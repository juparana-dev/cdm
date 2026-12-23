import { gsap } from 'gsap';
import { bindInput, bindings, type Action } from './input';
import { fitStage } from './shell';

const cues = [
  ["Conceito e Finalidade","Abertura","Antes de demonstrar a ferramenta, quero contextualizar rapidamente o que é o CDM, qual é sua finalidade e até onde vai sua responsabilidade."],
  ["Conceito e Finalidade","Apresentação do CDM","O CDM, Central de Dados Mestres, foi desenvolvido para simplificar e organizar o processo de cadastro no SAP. Atualmente, nosso foco está no cadastro de materiais."],
  ["Conceito e Finalidade","Construção do fluxo","A proposta é que a área de negócio consiga solicitar um material sem precisar dominar toda a complexidade do cadastro no SAP.\n\nEssa solicitação passa por um processo de validação e aprovação, até estar preparada para integração com o SAP."],
  ["Conceito e Finalidade","Conexão com o SAP","O SAP continua sendo nosso sistema oficial. O CDM funciona como um facilitador desse processo, trazendo padronização, controle e rastreabilidade desde a solicitação até o cadastro."],
  ["Escopo e evolução","Escopo atual","Atualmente, o CDM está direcionado ao cadastro de materiais, dentro do domínio de MM. A ferramenta contempla desde a solicitação até a integração com o SAP, incluindo o acompanhamento e a consulta simplificada dos materiais."],
  ["Escopo e evolução","Limites","É importante destacar que a atuação do CDM está restrita à governança dos dados mestres. Ele não substitui o SAP e não se propõe a executar processos transacionais, incluindo o faturamento."],
  ["Escopo e evolução","Roadmap","Temos uma perspectiva de evolução dentro desse mesmo propósito, com a ampliação dos modelos de materiais, o aprimoramento das validações e, futuramente, a inclusão do cadastro de parceiros de negócios, o BP."],
  ["Escopo e evolução","Transição","Olhando para o cadastro de materiais que temos hoje, o que muda na rotina de quem faz o pedido?"],
  ["Valor para o negócio","Menos erros e retrabalho","Imagine que falte uma informação no pedido de um material. Quanto antes a área identificar essa pendência, menor a chance de precisar refazer a solicitação."],
  ["Valor para o negócio","Agilidade e controle","Com os dados conferidos desde o início, a solicitação pode avançar com menos idas e vindas. Pelo histórico, dá para acompanhar em que etapa ela está e quem aprovou o pedido."],
  ["Valor para o negócio","Público","Quem sente essa diferença no dia a dia são as áreas de negócio. A própria pessoa que pediu o material consegue acompanhar o andamento e consultar o cadastro."],
  ["Valor para o negócio","Próximos passos","Vamos ampliar os modelos de materiais, validar o fluxo com as áreas e acompanhar as equipes nos primeiros cadastros. Agora vou mostrar como funciona uma solicitação no CDM."],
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
  const controls = q('#touch-controls');
  controls.hidden = role === 'previa';
  fitStage(stage, controls);
  const tl = gsap.timeline({ paused: true, defaults: { ease: 'power2.inOut', lazy: false } });
  const reveal = (selector: string, at: number, duration = .45, y = 12) =>
    tl.fromTo(selector, { autoAlpha: 0, y }, { autoAlpha: 1, y: 0, duration }, at);
  const line = (selector: string, at: number, duration: number) =>
    tl.fromTo(selector, { scaleX: 0 }, { scaleX: 1, duration }, at);

  tl.to({}, { duration: cues.length - 1 + .06 }, 0);
  // A marca começa como assunto e se transforma na assinatura do colchete.
  tl.fromTo('.governance', { autoAlpha: 0, y: -210, scale: 2.15 },
    { autoAlpha: 1, y: -230, scale: 2.15, duration: .55 }, .22);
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
    duration: .86,
    ease: 'none',
    onUpdate: () => {
      const elapsed = loader.time;
      kernel.currentTime = elapsed;
      ring.currentTime = Math.max(0, Math.min(1600, elapsed - 100));
    },
  }, .20);
  tl.set('.governance-lockup', { autoAlpha: 0 }, 0);
  tl.to('.brand-loader', { autoAlpha: 0, duration: .28 }, 1.14);
  reveal('.governance-lockup', 1.30, .36, 0);
  tl.to('.governance', { y: 0, scale: 1, duration: .65 }, 1.14);
  line('.track-in', 1.24, .58);
  for (const [index, at] of [1.21, 1.43, 1.64].entries()) {
    reveal(`.flow-item:nth-child(${index + 1})`, at, .32);
  }
  tl.fromTo('.flow-bracket', { autoAlpha: 0, scaleX: .87 }, { autoAlpha: 1, scaleX: 1, duration: .32 }, 1.68);
  line('.track-out', 2.14, .51);
  reveal('.endpoint', 2.49, .47, 0);
  tl.to('#concept', { autoAlpha: 0, duration: .23 }, 3.12);
  reveal('#scope', 3.36, .38);
  reveal('#scope .scope-limit', 4.19, .55);
  reveal('.scope-next', 5.16, .64);
  // Na transição para os ganhos, o olhar volta ao que existe hoje.
  tl.to('.scope-next', { opacity: .7, duration: .48 }, 6.18);
  tl.to('.scope-now', { backgroundColor: '#d9e6d3', duration: .48 }, 6.18);


  tl.to('#scope', { autoAlpha: 0, duration: .23 }, 7.12);
  reveal('#value', 7.36, .38);
  reveal('.gains li:nth-child(2)', 8.16);
  reveal('.gains li:nth-child(3)', 8.42);
  reveal('.audience', 9.19, .55);
  reveal('.steps', 10.12, .32, 0);
  line('.steps .flow-track', 10.24, .58);
  for (const [index, at] of [10.21, 10.43, 10.64].entries()) {
    reveal(`.steps li:nth-child(${index + 1})`, at, .32);
  }

  const state: State = { step: 0, paused: false, black: false, busy: false, started: null };
  const bound = (index: number) => Math.max(0, Math.min(cues.length - 1, index));
  const time = (index: number) => index + .06;
  let origin = 0;
  let target = 0;
  let tween: gsap.core.Tween | undefined;
  let panel: Window | null = null;
  let settled = -Infinity;
  const scenes = [q('#concept'), q('#scope'), q('#value')];
  const visibleScene = () => tl.time() >= 7.36 ? 2 : tl.time() >= 3.36 ? 1 : 0;
  const paint = () => {
    stage.dataset.step = String(state.step);
    stage.dataset.target = String(target);
    stage.dataset.busy = String(state.busy);
    stage.dataset.paused = String(state.paused);

    const active = visibleScene();
    scenes.forEach((scene, index) => {
      scene.inert = index !== active;
      scene.setAttribute('aria-hidden', String(scene.inert));
    });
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
    const secondsPerBeat = (origin === 0 && pending === 1) || (origin === 1 && pending === 0)
      ? 1.8 / .86
      : .82;
    tween = tl.tweenTo(time(index), {
      duration: Math.max(.12, Math.abs(tl.time() - time(index)) * secondsPerBeat),
      ease: 'none',
      onUpdate: () => {
        if (scenes[visibleScene()].inert) paint();
      },
      onComplete: () => finish(index),
    });
    paint();
  };
  const hold = () => {
    tween?.paused(state.black || state.paused);
    paint();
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
  for (const button of controls.querySelectorAll<HTMLButtonElement>('button[data-action]')) {
    button.addEventListener('click', () => dispatch(button.dataset.action as Action));
  }
  if (channel) channel.onmessage = ({ data }: MessageEvent<Wire>) => {
    if (data?.type === 'hello') paint();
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
