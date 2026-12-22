using System;
using System.Runtime.InteropServices;
using System.Text;
using System.Windows.Automation;

// Uma consulta por atalho. O processo pai limita a duração de provedores lentos.
internal static class Selection
{
    [DllImport("user32.dll")]
    private static extern IntPtr GetForegroundWindow();

    internal static string Read(AutomationElement focused)
    {
        if (focused == null || focused.Current.IsPassword) return "";
        object provider;
        if (!focused.TryGetCurrentPattern(TextPattern.Pattern, out provider)) return "";
        var ranges = ((TextPattern)provider).GetSelection();
        if (ranges == null || ranges.Length == 0) return "";
        return ranges[0].GetText(281);
    }

    [MTAThread]
    private static int Main()
    {
        try
        {
            IntPtr window = GetForegroundWindow();
            if (window == IntPtr.Zero) return 0;
            string text = Read(AutomationElement.FocusedElement);
            if (String.IsNullOrWhiteSpace(text) || GetForegroundWindow() != window) return 0;
            Console.OutputEncoding = new UTF8Encoding(false);
            Console.Write(text);
            return 0;
        }
        catch (Exception) { return 1; }
    }
}
