/**
 * 页面基类：统一管理页面级定时器，页面销毁时自动清理；
 * 并把 Page 生命周期桥接到根组件的同名方法（onShow/onHide/onUnload）。
 * 组件钩子写法双保险：methods 同名项供本转发调用，顶层同名项供运行时 $options 直调。
 */
export class BasePage extends $falcon.Page {
  constructor() {
    super()
    this._timers = new Set()
    this.options = {}
  }

  setTimeout(fn, ms) {
    const token = setTimeout(() => {
      this._timers.delete(token)
      fn()
    }, ms)
    this._timers.add(token)
    return token
  }

  setInterval(fn, ms) {
    const token = setInterval(fn, ms)
    this._timers.add(token)
    return token
  }

  clearTimer(token) {
    clearTimeout(token)
    clearInterval(token)
    this._timers.delete(token)
  }

  _clearAllTimers() {
    for (const token of this._timers) {
      clearTimeout(token)
      clearInterval(token)
    }
    this._timers.clear()
  }

  _callRootHook(name, arg) {
    const root = this.$root
    if (root && typeof root[name] === 'function') {
      try {
        root[name](arg)
      } catch (err) {
        console.log('[readex] 组件钩子 ' + name + ' 出错:', err)
      }
    }
  }

  onLoad(options) {
    if (typeof super.onLoad === 'function') super.onLoad(options)
    this.options = options || {}
    this._callRootHook('onLoad', this.options)
  }

  onNewOptions(options) {
    if (typeof super.onNewOptions === 'function') super.onNewOptions(options)
    this.options = options || {}
    this._callRootHook('onNewOptions', this.options)
  }

  onShow(options) {
    if (typeof super.onShow === 'function') super.onShow(options)
    this._callRootHook('onShow', options)
  }

  onHide() {
    if (typeof super.onHide === 'function') super.onHide()
    this._callRootHook('onHide')
  }

  onUnload() {
    this._callRootHook('onUnload')
    this._clearAllTimers()
    if (typeof super.onUnload === 'function') super.onUnload()
  }

  onDestroy() {
    this._clearAllTimers()
    super.onDestroy()
  }
}
