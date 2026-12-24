/* The bridge to the iPhone and iPad app in ../ios. In a browser all of this does nothing.
   The app puts what it knows into window.__unfold before the game starts: { saves: [text, …], cloud: true or false, remind: { on, time } } */
const Native = (() => {
  const port = self.webkit?.messageHandlers?.unfold, info = self.__unfold || {}, on = !!(port && self.__unfold), send = (kind, data = {}) => { if (on) port.postMessage({ kind, ...data }); };
  // hooks: receive(texts) takes in what another device saved, open(place) goes there, denied() is called when notifications are not allowed
  return { on, info, send, feel: (what, much = 1) => send('feel', { what, much: +much || 0 }), receive() { }, open() { }, denied() { } };
})();
