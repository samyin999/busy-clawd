# Shows Clawd on top of the Windows taskbar. taskbar.ts draws him and sends one line per picture:
#   claim;walk;place;busy;x,y,w,h,#rrggbb;...
param([int]$Parent = 0, [string]$Preview, [string]$Lines)

Add-Type -ReferencedAssemblies System.Windows.Forms, System.Drawing -TypeDefinition @"
using System;
using System.Collections.Generic;
using System.Diagnostics;
using System.Drawing;
using System.Drawing.Drawing2D;
using System.Drawing.Imaging;
using System.Globalization;
using System.IO.MemoryMappedFiles;
using System.Runtime.InteropServices;
using System.Threading;
using System.Windows.Forms;

public class ClawdWindow : Form {
    [StructLayout(LayoutKind.Sequential)] struct PT { public int X, Y; public PT(int x, int y) { X = x; Y = y; } }
    [StructLayout(LayoutKind.Sequential)] struct SZ { public int W, H; public SZ(int w, int h) { W = w; H = h; } }
    [StructLayout(LayoutKind.Sequential, Pack = 1)] struct BLEND { public byte Op, Flags, Alpha, Format; }
    [DllImport("user32.dll")] static extern bool UpdateLayeredWindow(IntPtr h, IntPtr dst, ref PT pos, ref SZ size, IntPtr src, ref PT srcPos, int key, ref BLEND blend, int flags);
    [DllImport("user32.dll")] static extern bool SetWindowPos(IntPtr h, IntPtr after, int x, int y, int cx, int cy, uint flags);
    [DllImport("user32.dll")] static extern bool ShowWindow(IntPtr h, int cmd);
    [DllImport("user32.dll")] static extern IntPtr GetDC(IntPtr h);
    [DllImport("user32.dll")] static extern int ReleaseDC(IntPtr h, IntPtr dc);
    [DllImport("gdi32.dll")] static extern IntPtr CreateCompatibleDC(IntPtr dc);
    [DllImport("gdi32.dll")] static extern IntPtr SelectObject(IntPtr dc, IntPtr o);
    [DllImport("gdi32.dll")] static extern bool DeleteObject(IntPtr o);
    [DllImport("gdi32.dll")] static extern bool DeleteDC(IntPtr dc);
    [DllImport("user32.dll")] public static extern bool SetProcessDPIAware();

    const int Height48 = 48, Alone = 96, PerHelper = 38;
    volatile string latest;
    volatile bool claim, over;
    string shown = "";
    double x = -1, way = -1;
    int ticks, rest;
    double scale;
    bool visible;
    readonly int parent;
    EventWaitHandle stop;
    MemoryMappedFile memory;
    MemoryMappedViewAccessor owner;
    readonly int me = Process.GetCurrentProcess().Id;

    public ClawdWindow(int parent) {
        this.parent = parent;
        FormBorderStyle = FormBorderStyle.None; ShowInTaskbar = false; StartPosition = FormStartPosition.Manual;
        Location = new Point(-4000, -4000); Size = new Size(1, 1);
    }
    // layered, clicks go through, not in Alt+Tab, never takes the focus, on top
    protected override CreateParams CreateParams {
        get { var p = base.CreateParams; p.ExStyle |= 0x80000 | 0x20 | 0x80 | 0x08000000 | 0x8; return p; }
    }
    protected override bool ShowWithoutActivation { get { return true; } }

    public void Run() {
        stop = new EventWaitHandle(false, EventResetMode.ManualReset, "Local\\BusyClawdTaskbarStop");
        stop.Reset();
        memory = MemoryMappedFile.CreateOrOpen("Local\\BusyClawdTaskbarOwner", 4);
        owner = memory.CreateViewAccessor();
        using (var g = Graphics.FromHwnd(IntPtr.Zero)) scale = g.DpiX / 96.0 * 4.0 / 3.0;
        var reader = new Thread(() => {
            string line;
            while ((line = Console.In.ReadLine()) != null) {
                if (line.StartsWith("1;")) claim = true;
                latest = line;
            }
            over = true;
        });
        reader.IsBackground = true;
        reader.Start();
        var timer = new System.Windows.Forms.Timer();
        timer.Interval = 30;
        timer.Tick += (s, e) => Step();
        timer.Start();
        var handle = Handle;
        Application.Run();
    }

    static bool Alive(int pid) {
        try { return !Process.GetProcessById(pid).HasExited; } catch { return false; }
    }

    void Step() {
        ticks++;
        if (over || stop.WaitOne(0) || (parent > 0 && ticks % 33 == 0 && !Alive(parent))) { Application.ExitThread(); return; }
        var line = latest;
        if (line == null) return;
        // One Clawd for all sessions: the one that last began to work
        int holder = owner.ReadInt32(0);
        if (claim || holder == 0 || (ticks % 33 == 0 && holder != me && !Alive(holder))) { owner.Write(0, me); holder = me; claim = false; }
        if (holder != me) { if (visible) { ShowWindow(Handle, 0); visible = false; shown = ""; } return; }

        var f = line.Split(';');
        bool walk = f[1] == "1", busy = f[3] == "1";
        var area = Screen.PrimaryScreen.WorkingArea;
        int units = walk ? Alone : Alone + 5 * PerHelper;
        int w = (int)Math.Ceiling(units * scale), h = (int)Math.Round(Height48 * scale);
        bool walks = walk && !busy;
        if (walk) {
            int max = area.Width - w;
            if (x < 0) x = max;
            if (walks) {
                if (rest > 0) { rest--; walks = false; }
                else {
                    x += way * 1.2 * scale;
                    if (x <= 0) { x = 0; way = 1; }
                    if (x >= max) { x = max; way = -1; }
                    if (new Random(ticks).Next(400) == 0) rest = 130;
                }
            }
            x = Math.Max(0, Math.Min(max, x));
        }
        // Clawd's own middle, in his pixels from the left of the picture, where there is room for five minis
        double middle = 5 * PerHelper + 24;
        int left = walk ? area.Left + (int)x
            : f[2] == "left" ? area.Left + 8
            : f[2] == "middle" ? area.Left + area.Width / 2 - (int)(middle * scale)
            : area.Right - w - 8;
        int top = area.Bottom - h;
        int phase = walks ? ticks / 6 % 2 : -1;
        var key = line + "|" + left + "|" + top + "|" + phase;
        if (!visible) { ShowWindow(Handle, 8); visible = true; }
        if (key != shown) {
            shown = key;
            // At the left edge it is all the other way round, so that he is as near to it as he is to the right one
            using (var picture = Render(f, w, h, scale, phase, !walk && f[2] == "left")) Put(picture, left, top);
        }
        // the taskbar and other windows would otherwise get in front
        if (ticks % 10 == 0) SetWindowPos(Handle, (IntPtr)(-1), 0, 0, 0, 0, 0x13);
    }

    static Bitmap Render(string[] f, int w, int h, double scale, int phase, bool mirrored) {
        var picture = new Bitmap(w, h, PixelFormat.Format32bppPArgb);
        using (var g = Graphics.FromImage(picture)) {
            g.SmoothingMode = SmoothingMode.None;
            int leg = 0;
            for (int i = 4; i < f.Length; i++) {
                var p = f[i].Split(',');
                if (p.Length != 5 || !p[4].StartsWith("#")) continue;
                double px = Num(p[0]), py = Num(p[1]), pw = Num(p[2]), ph = Num(p[3]);
                // while he walks, his legs take turns
                if (phase >= 0 && pw == 2 && ph == 5 && p[4].ToLowerInvariant() == "#d97757" && leg++ % 2 == phase) ph = 4;
                int l = (int)Math.Round(px * scale), t = (int)Math.Round(py * scale);
                int r = (int)Math.Round((px + pw) * scale), b = (int)Math.Round((py + ph) * scale);
                if (mirrored) { int from = l; l = w - r; r = w - from; }
                using (var brush = new SolidBrush(Colour(p[4]))) g.FillRectangle(brush, l, t, r - l, b - t);
            }
        }
        return picture;
    }
    static double Num(string s) { return double.Parse(s, CultureInfo.InvariantCulture); }
    static Color Colour(string s) {
        var hex = s.Substring(1);
        uint v = uint.Parse(hex, NumberStyles.HexNumber);
        if (hex.Length == 8) return Color.FromArgb((int)(v & 255), (int)(v >> 24), (int)((v >> 16) & 255), (int)((v >> 8) & 255));
        return Color.FromArgb(255, (int)(v >> 16) & 255, (int)(v >> 8) & 255, (int)v & 255);
    }
    public static void Save(string line, string file) {
        var f = line.Split(';');
        using (var picture = Render(f, 286 * 4, 48 * 4, 4, -1, f[2] == "left")) picture.Save(file, ImageFormat.Png);
    }

    void Put(Bitmap picture, int left, int top) {
        IntPtr screen = GetDC(IntPtr.Zero), dc = CreateCompatibleDC(screen), bmp = picture.GetHbitmap(Color.FromArgb(0)), old = SelectObject(dc, bmp);
        var pos = new PT(left, top); var size = new SZ(picture.Width, picture.Height); var from = new PT(0, 0);
        var blend = new BLEND { Op = 0, Flags = 0, Alpha = 255, Format = 1 };
        UpdateLayeredWindow(Handle, screen, ref pos, ref size, dc, ref from, 0, ref blend, 2);
        SelectObject(dc, old); DeleteObject(bmp); DeleteDC(dc); ReleaseDC(IntPtr.Zero, screen);
    }
}
"@

if ($Preview) { [ClawdWindow]::Save((Get-Content -LiteralPath $Lines -TotalCount 1), $Preview); return }
[void][ClawdWindow]::SetProcessDPIAware()
(New-Object ClawdWindow $Parent).Run()
