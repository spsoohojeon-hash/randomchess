using System;
using System.Diagnostics;
using System.IO;
using System.Windows.Forms;

internal static class RandomChess {
    private const string Url = "https://randomchess.sp-soohojeon.workers.dev/";
    [STAThread]
    private static void Main() {
        string[] roots = { Environment.GetEnvironmentVariable("ProgramFiles(x86)"), Environment.GetEnvironmentVariable("ProgramFiles"), Environment.GetFolderPath(Environment.SpecialFolder.LocalApplicationData) };
        string[] browsers = { @"Microsoft\Edge\Application\msedge.exe", @"Google\Chrome\Application\chrome.exe" };
        foreach (string browser in browsers) foreach (string root in roots) {
            if (String.IsNullOrEmpty(root)) continue;
            string executable = Path.Combine(root, browser);
            if (!File.Exists(executable)) continue;
            try {
                Process.Start(new ProcessStartInfo(executable, "--app=" + Url) { UseShellExecute = false });
                return;
            } catch { /* Try the next installed browser. */ }
        }
        try { Process.Start(new ProcessStartInfo(Url) { UseShellExecute = true }); }
        catch { MessageBox.Show("Could not open RandomChess. Check your browser and internet connection.\n" + Url,"RandomChess",MessageBoxButtons.OK,MessageBoxIcon.Error); }
    }
}
