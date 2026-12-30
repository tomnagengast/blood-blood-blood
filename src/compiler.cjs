const { execFile } = require('node:child_process')

exports.query = function query(command, cwd, args, signal) {
  return new Promise((resolve, reject) => {
    execFile(command, [...args, '--json'], {
      cwd, signal, maxBuffer: 32 * 1024 * 1024, windowsHide: true,
    }, (error, stdout, stderr) => {
      // Failed assertions also return a complete report with a nonzero exit code.
      try {
        const report = JSON.parse(stdout)
        if (report.ok === false && report.message) return reject(new Error(report.message))
        return resolve(report)
      } catch {}
      reject(new Error(stderr.trim() || stdout.trim() || error?.message || 'Missing Blood compiler output'))
    })
  })
}
