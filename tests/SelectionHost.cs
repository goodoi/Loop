using System;
using System.Windows.Forms;
using System.Runtime.InteropServices;
using System.Windows.Automation;
using System.Threading.Tasks;

// Janela descartável com conteúdo conhecido. Só envia o atalho se tiver o foco.
internal class SelectionHost : Form
{
    [DllImport("user32.dll")] private static extern IntPtr GetForegroundWindow();
    [DllImport("user32.dll")] private static extern bool SetForegroundWindow(IntPtr window);
    [DllImport("user32.dll")] private static extern int GetWindowRgn(IntPtr hwnd, IntPtr region);
    [DllImport("gdi32.dll")] private static extern IntPtr CreateRectRgn(int x1, int y1, int x2, int y2);
    [DllImport("gdi32.dll")] private static extern bool PtInRegion(IntPtr region, int x, int y);
    [DllImport("gdi32.dll")] private static extern bool DeleteObject(IntPtr handle);
    private readonly TextBox box = new TextBox();
    private readonly System.Windows.Forms.Timer timer = new System.Windows.Forms.Timer();

    private SelectionHost()
    {
        Text = "Loop - teste de captura";
        TopMost = true;
        box.Text = "Antes [Revisar proposta 42] depois";
        box.Dock = DockStyle.Fill;
        Controls.Add(box);
        Shown += delegate {
            BringToFront();
            Activate();
            SetForegroundWindow(Handle);
            box.Focus();
            box.Select(7, 19);
            timer.Interval = 300;
            timer.Tick += OnTick;
            timer.Start();
        };
    }

    private async void OnTick(object sender, EventArgs e)
    {
        timer.Stop();
        if (!box.Focused || GetForegroundWindow() != Handle) {
            // Sem foco, verifique a seleção da nossa própria janela sem emitir teclas.
            var handle = box.Handle;
            string actual = await Task.Run(() => Selection.Read(AutomationElement.FromHandle(handle)));
            Console.Write(actual);
            Close();
            return;
        }
        timer.Tick -= OnTick;
        timer.Interval = 2000;
        timer.Tick += delegate { Close(); };
        timer.Start();
        SendKeys.SendWait("^+l");
    }

    [STAThread]
    private static int Main(string[] args)
    {
        IntPtr region = CreateRectRgn(0, 0, 0, 0);
        try {
            if (GetWindowRgn(new IntPtr(long.Parse(args[0])), region) == 0 ||
                PtInRegion(region, 2, 200)) return 3;
        } finally { DeleteObject(region); }
        Application.Run(new SelectionHost());
        return Environment.ExitCode;
    }
}
