import { gsap } from 'gsap';
import { bindInput, bindings, type Action } from './input';
import { fitStage } from './shell';

const cues = [
  ['Conceito e finalidade', 'Para que o CDM existe', 'Antes da demonstração, quero mostrar como uma necessidade da área vira um cadastro oficial de material no SAP. O CDM organiza esse caminho.'],
  ['Conceito e finalidade', 'A necessidade nasce no negócio', 'Quem precisa do material pesquisa o que já existe e abre uma solicitação quando precisa de um novo cadastro. O formulário orienta o preenchimento.'],
  ['Conceito e finalidade', 'Validação, aprovação e revisão', 'O CDM aplica regras ao longo do fluxo. Os responsáveis conferem os dados, podem pedir correção e aprovam. A revisão prepara o envio ao SAP.'],
  ['Conceito e finalidade', 'O cadastro oficial fica no SAP', 'Depois da revisão, o cadastro segue para o SAP. No CDM, a área acompanha o retorno, consulta o histórico e encontra informações úteis para o dia a dia.'],
  ['Delimitação do escopo', 'Até onde o CDM atua', 'Hoje o foco é materiais. A responsabilidade do CDM vai da solicitação ao acompanhamento do retorno do cadastro.'],
  ['Delimitação do escopo', 'A fronteira de responsabilidade', 'O CDM organiza o fluxo de cadastro e disponibiliza consulta simplificada. O SAP mantém o registro oficial do material.'],
  ['Delimitação do escopo', 'Faturamento e notas fiscais', 'Faturamento, emissão de notas fiscais e outras transações seguem seus próprios processos. A responsabilidade pela execução permanece com as áreas e fluxos correspondentes.'],
  ['Delimitação do escopo', 'Um dado pode servir a vários processos', 'O material cadastrado pode ser usado pelo faturamento. Usar o mesmo dado não transfere a execução do processo. Agora vamos ver como o fluxo funciona no CDM.'],
] as const;

const q = <T extends HTMLElement>(selector: string) => document.querySelector<T>(selector)!;
const params = new URLSearchParams(location.search);
const role = params.get('modo');
const stage = q('#stage');
const presenter = q('#presenter');
const blackout = q('#blackout');
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
const channelId = params.get('sessao') ?? crypto.randomUUID?.() ?? String(Date.now());
const channel = role === 'previa' ? null : new BroadcastChannel('cdm-show:' + channelId);
const previewUrl = (step: number) => {
  const url = new URL(location.href);
  url.search = new URLSearchParams({ modo: 'previa', etapa: String(step) }).toString();
  return url.href;
};
type State = { step: number; paused: boolean; black: boolean; busy: boolean; started: number | null };
type Wire = { type: 'hello' } | { type: 'action'; action: Action } | { type: 'state'; state: State };

if (role === 'apresentador') runPresenter();
else runStage();

function runStage() {
  fitStage(stage);
  const tl = gsap.timeline({ paused: true, defaults: { ease: 'power2.inOut', lazy: false } });
  const reveal = (selector: string, at: number, duration = .45, y = 12) =>
    tl.fromTo(selector, { autoAlpha: 0, y }, { autoAlpha: 1, y: 0, duration }, at);
  const line = (selector: string, at: number, duration: number) =>
    tl.fromTo(selector, { scaleX: 0 }, { scaleX: 1, duration }, at);

  tl.to({}, { duration: 7.06 }, 0);
  reveal('.origin', .12, .33);
  line('.track-in', .30, .56);
  tl.fromTo('.signal', { x: 0, autoAlpha: 0 }, { x: 272, autoAlpha: 1, duration: .50 }, .32);
  tl.to('.signal', { autoAlpha: 0, duration: .17 }, .74);
  // A geometria e os pivôs são do BrandLoader usado na inicialização
  // do CDM. A timeline controla um ciclo de 1,6 s do loader oficial.
  const ring = q('.cdm-bootstrap-structure').animate(
    [{ transform: 'rotate(0deg)' }, { transform: 'rotate(360deg)' }],
    { duration: 1600, fill: 'both' },
  );
  const kernel = q('.cdm-bootstrap-db').animate([
    { opacity: 1, transform: 'scale(1)', offset: 0, easing: 'ease-out' },
    { opacity: .75, transform: 'scale(.96)', offset: 1 / 18, easing: 'ease-in-out' },
    { opacity: 1, transform: 'scale(1)', offset: .5, easing: 'ease-in-out' },
    { opacity: .75, transform: 'scale(.96)', offset: 17 / 18, easing: 'ease-out' },
    { opacity: 1, transform: 'scale(1)', offset: 1 },
  ], { duration: 1800, fill: 'both' });
  ring.pause();
  kernel.pause();
  ring.currentTime = kernel.currentTime = 0;
  const loader = { time: 0 };
  tl.to(loader, {
    time: 1800,
    duration: 1,
    ease: 'none',
    onUpdate: () => {
      const elapsed = loader.time;
      kernel.currentTime = elapsed;
      ring.currentTime = Math.max(0, Math.min(1600, elapsed - 100));
    },
  }, 1.06);

  line('.track-out', 2.10, .57);
  tl.fromTo('.signal', { x: 505, autoAlpha: 0 }, { x: 777, autoAlpha: 1, duration: .51, immediateRender: false }, 2.13);
  tl.to('.signal', { autoAlpha: 0, duration: .13 }, 2.60);
  reveal('.end', 2.49, .44, 0);
  tl.to('#concept', { autoAlpha: 0, duration: .23 }, 3.12);
  reveal('#scope', 3.36, .38);
  tl.fromTo('.boundary', { scaleY: 0 }, { scaleY: 1, duration: .45 }, 4.12);
  reveal('.foundation', 4.36, .40, 0);
  reveal('.ops', 5.18, .49);
  line('.usage-track', 6.11, .58);
  tl.fromTo('.usage-node', { x: -543, autoAlpha: 0 }, { x: 0, autoAlpha: 1, duration: .60 }, 6.15);

  const state: State = { step: 0, paused: false, black: false, busy: false, started: null };
  const bound = (index: number) => Math.max(0, Math.min(cues.length - 1, index));
  const time = (index: number) => index + .06;
  let origin = 0;
  let target = 0;
  let tween: gsap.core.Tween | undefined;
  let panel: Window | null = null;
  let settled = -Infinity;
  const paint = (visibleStep = state.step) => {
    stage.dataset.step = String(state.step);
    stage.dataset.target = String(target);
    stage.dataset.busy = String(state.busy);
    stage.dataset.paused = String(state.paused);

    const second = visibleStep >= 4;
    for (const [id, hidden] of [['#concept', second], ['#scope', !second]] as const) {
      q(id).inert = hidden;
      q(id).setAttribute('aria-hidden', String(hidden));
    }
    blackout.hidden = !state.black;
    stage.inert = state.black;
    channel?.postMessage({ type: 'state', state } satisfies Wire);
  };
  const finish = (index: number) => {
    state.step = index;
    origin = target = index;
    state.busy = false;
    settled = performance.now();
    tween = undefined;
    paint();
  };
  const jump = (index: number) => {
    tween?.kill();
    tl.seek(time(index), false);
    finish(index);
  };
  const go = (index: number) => {
    tween?.kill();
    target = index;
    if (reduced.matches) return jump(index);
    state.busy = true;
    tween = tl.tweenTo(time(index), {
      duration: Math.max(.12, Math.abs(tl.time() - time(index)) * (origin === 1 && pending === 2 || origin === 2 && pending === 1 ? 1.8 : .72)),
      ease: 'none',
      onUpdate: () => {
        const visible = tl.time() >= 3.36 ? 4 : 0;

        if ((q('#scope').getAttribute('aria-hidden') === 'true') === Boolean(visible)) paint(visible);
      },
      onComplete: () => finish(index),
    });
    paint(tl.time() >= 3.36 ? 4 : 0);
  };
  const hold = () => {
    tween?.paused(state.black || state.paused);
    paint(tl.time() >= 3.36 ? 4 : 0);
  };
  function dispatch(action: Action) {
    if (action === 'presenter') {
      const url = new URL(location.href);
      url.search = new URLSearchParams({ modo: 'apresentador', sessao: channelId }).toString();
      panel = panel && !panel.closed ? panel : window.open(url, 'cdm-apresentador-' + channelId, 'popup,width=1100,height=780');
      panel?.focus();
      return;
    }
    if (action === 'fullscreen') {
      const request = document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen();
      void request.catch(() => {});
      return;
    }
    if (action === 'reset') {
      Object.assign(state, { paused: false, black: false, started: null });
      jump(0);
      settled = -Infinity;
      return;
    }
    if (action === 'blackout') { state.black = !state.black; hold(); return; }
    if (action === 'pause') { state.paused = !state.paused; hold(); return; }
    if (state.black) { state.black = false; hold(); return; }
    if (state.paused) return;
    const dir = action === 'next' ? 1 : -1;
    if (state.busy) {
      if (target === origin) {
        const resume = origin + dir;
        // Só volta a avançar nesta transição se for em direção ao destino original.
        if (resume === pending) go(pending);
      } else if (Math.sign(target - origin) !== dir) go(origin);
      return;
    }
    if (performance.now() - settled < 240) return;
    const index = bound(state.step + dir);
    if (index === state.step) return;
    state.started ??= Date.now();
    origin = state.step;
    pending = index;
    go(index);
  }
  let pending = 0;
  const initial = Number(params.get('etapa') ?? 0);
  jump(bound(Number.isInteger(initial) ? initial : 0));
  settled = -Infinity;
  stage.classList.add('ready');
  if (role === 'previa') return;
  reduced.addEventListener('change', () => { if (reduced.matches && state.busy) jump(target); });
  bindInput(dispatch);
  if (channel) channel.onmessage = ({ data }: MessageEvent<Wire>) => {
    if (data?.type === 'hello') paint(tl.time() >= 3.36 ? 4 : 0);
    if (data?.type === 'action' && Object.hasOwn(bindings, data.action)) dispatch(data.action);
  };
}

function runPresenter() {
  stage.hidden = true;
  presenter.hidden = false;
  document.body.classList.add('presenter-mode');
  const preview = q<HTMLIFrameElement>('#preview');
  const clock = q('#clock');
  let started: number | null = null;
  let lastSeen = -Infinity;
  const send = (action: Action) => {
    if (action !== 'presenter' && action !== 'fullscreen') channel?.postMessage({ type: 'action', action } satisfies Wire);
  };
  bindInput(send);
  for (const button of presenter.querySelectorAll<HTMLButtonElement>('button[data-action]')) {
    button.addEventListener('click', () => send(button.dataset.action as Action));
  }
  function tick() {
    const seconds = started === null ? 0 : Math.max(0, Math.floor((Date.now() - started) / 1000));
    clock.textContent = [Math.floor(seconds / 60), seconds % 60].map((n) => String(n).padStart(2, '0')).join(':');
    if (performance.now() - lastSeen > 2500) q('#status').textContent = 'Abra este painel pelo palco com Shift + S.';
  }
  if (channel) channel.onmessage = ({ data }: MessageEvent<Wire>) => {
    if (data?.type !== 'state') return;
    lastSeen = performance.now();
    const { step, paused, black, busy } = data.state;
    const cue = cues[step];
    if (!cue) return;
    const next = cues[step + 1];
    q('#current-scene').textContent = cue[0] + ' · ' + (step % 4 + 1) + '/4';
    q('#current-cue').textContent = cue[1];
    q('#notes').textContent = cue[2];
    q('#next').textContent = next?.[1] ?? 'Demonstração no CDM';
    q('#status').textContent = black ? 'Tela preta' : paused ? 'Pausado' : busy ? 'Em transição' : '';
    q('[data-action="pause"]').setAttribute('aria-pressed', String(paused));
    q('[data-action="blackout"]').setAttribute('aria-pressed', String(black));
    preview.parentElement!.hidden = !next;
    if (next && preview.src !== previewUrl(step + 1)) preview.src = previewUrl(step + 1);
    started = data.state.started;
    tick();
  };
  const hello = () => channel?.postMessage({ type: 'hello' } satisfies Wire);
  hello();
  setInterval(() => { hello(); tick(); }, 1000);
}
