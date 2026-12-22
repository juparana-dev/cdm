// Palco fixo e letterbox adaptados de workshop-ti-juparana/src/core/shell.ts.
export function fitStage(stage: HTMLElement) {
  const fit = () => {
    const width = 1920;
    const height = 1080;
    const scale = Math.min(innerWidth / width, innerHeight / height);
    stage.style.transform = `translate(${(innerWidth - width * scale) / 2}px, ${(innerHeight - height * scale) / 2}px) scale(${scale})`;
  };
  addEventListener('resize', fit);
  fit();
}
