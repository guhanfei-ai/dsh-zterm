/**
 * node-pty 1.1.0 的 macOS 预编译辅助程序可能以 0644 分发；只修复该依赖内的辅助程序。
 * 自 0.3.1 起安装期不再执行任何脚本；本函数在首次使用本地终端前于运行时补执行位，
 * 逻辑照搬已删除的 scripts/prepare-native.mjs（同样的两个候选路径与防护检查）。
 * SSH 不需要 node-pty；resolve 不到该可选依赖时静默返回。
 */
import { createRequire } from 'node:module'
import { dirname, join, relative, isAbsolute } from 'node:path'
import { existsSync, realpathSync, lstatSync, chmodSync } from 'node:fs'

let prepared = false

/**
 * 进程内执行一次的检查／补权：失败只输出警告，不影响插件其余功能。
 */
export function ensureNativePtyReady(): void {
  if (prepared || process.platform !== 'darwin') return
  prepared = true
  try {
    const require = createRequire(import.meta.url)
    let packagePath: string
    try { packagePath = require.resolve('node-pty/package.json') } catch { return }
    const root = realpathSync(dirname(packagePath))
    for (const candidate of [join(root, 'prebuilds', `darwin-${process.arch}`, 'spawn-helper'), join(root, 'build', 'Release', 'spawn-helper')]) {
      if (!existsSync(candidate)) continue
      const info = lstatSync(candidate), resolved = realpathSync(candidate), inside = relative(root, resolved)
      if (!info.isFile() || info.isSymbolicLink() || inside.startsWith('..') || isAbsolute(inside)) throw new Error('node-pty 辅助程序路径无效')
      if (!(info.mode & 0o111)) chmodSync(candidate, info.mode | 0o111)
    }
  } catch (err) {
    console.error(`[dsh-zterm] node-pty macOS spawn-helper 执行位修复失败：${err instanceof Error ? err.message : String(err)}。本地终端可能无法启动，请手动为依赖目录内的 spawn-helper 添加执行位。`)
  }
}
