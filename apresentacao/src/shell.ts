// Os estados das cenas são os mesmos em retrato e paisagem.
export function fitStage(stage: HTMLElement, controls: HTMLElement) {
  const fit = () => {
    const { clientWidth: viewportWidth, clientHeight: viewportHeight } = document.documentElement;
    const availableHeight = viewportHeight - controls.offsetHeight;
    stage.dataset.layout = viewportWidth < availableHeight ? 'portrait' : 'landscape';
    const width = stage.offsetWidth;
    const height = stage.offsetHeight;
    const scale = Math.min(viewportWidth / width, availableHeight / height);
    stage.style.transform = `translate(${(viewportWidth - width * scale) / 2}px, ${(availableHeight - height * scale) / 2}px) scale(${scale})`;
  };
  addEventListener('resize', fit);
  fit();
}
