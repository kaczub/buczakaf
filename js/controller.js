(() => {
  "use strict";

  function Controller() {
    React.useLayoutEffect(() => {
      const { pathname, search, hash } = location;
      if (pathname.endsWith("/index.html") && location.protocol !== "file:") {
        history.replaceState(history.state, "", pathname.slice(0, -10) + search + hash);
      }
      let leavingPage;
      function navigate(event) {
        if (event.defaultPrevented || event.button || event.ctrlKey || event.metaKey ||
            event.shiftKey || event.altKey || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
        const link = event.target.closest("a[href]");
        if (!link || link.target || link.hasAttribute("download") ||
            link.origin !== location.origin || link.protocol !== location.protocol ||
            link.pathname === location.pathname || !link.pathname.endsWith("/")) return;
        // Gallery tiles handle their own entrance across portfolio pages.
        if (link.closest(".nav") && document.querySelector(".sheet")) return;
        const content = document.querySelector(".app > main:not([hidden]), #board:not([hidden])");
        if (!content?.animate) return;
        event.preventDefault();
        leavingPage?.cancel();
        const destination = link.href;
        leavingPage = content.animate(
          [{ opacity: 1, transform: "none" }, { opacity: 0, transform: "translateY(-10px)" }],
          { duration: 170, easing: "ease-in", fill: "forwards" },
        );
        leavingPage.onfinish = () => location.assign(destination);
      }
      function reset() {
        leavingPage?.cancel();
        leavingPage = null;
      }
      document.addEventListener("click", navigate);
      window.addEventListener("pageshow", reset);
      return () => {
        document.removeEventListener("click", navigate);
        window.removeEventListener("pageshow", reset);
        reset();
      };
    }, []);

    React.useEffect(() => {
      const wrapper = document.querySelector("main");
      const motion = matchMedia("(prefers-reduced-motion: reduce)");
      let lenis;
      function syncScroll() {
        lenis?.destroy();
        lenis = motion.matches ? null : new Lenis({
          wrapper,
          content: wrapper,
          naiveDimensions: true, // Photos and guestbook entries load asynchronously.
          autoRaf: true,
          syncTouch: false,
          prevent: node => node.matches?.("textarea, dialog, #board"),
        });
      }
      syncScroll();
      motion.addEventListener("change", syncScroll);
      return () => {
        motion.removeEventListener("change", syncScroll);
        lenis?.destroy();
      };
    }, []);
    return null;
  }

  const root = document.getElementById("controller");

  if (root) {
    ReactDOM.createRoot(root).render(React.createElement(Controller));
  }
})();
