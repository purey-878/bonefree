import { useEffect, useRef, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { ArrowLeft, ArrowRight, Check, ChefHat, createLucideIcon, Flame, Leaf, RotateCcw, Salad, ShieldCheck, Soup, Sparkles, UtensilsCrossed, Wheat } from 'lucide-react';
import { Paulo } from '../components/Paulo';
import Navbar from '../components/Navbar';
import { ProductCard } from '../components/ui/ProductCard';
import { toDomain } from '../api/mappers';
import type { Product } from '../types/product';
import type { Answers, Configuration, Match, RecommendationResult, Text } from '../services/mealFinderService';
import { resolvedLocale } from '../i18n';
import '../i18n/mealFinder';
import { mealFinderService } from '../services/mealFinderService';
import './MealFinder.css';

const Taco = createLucideIcon('Taco', [
 ['path', { d: 'M3 19a9 9 0 0 1 18 0Z', key: 'shell' }],
 ['path', { d: 'M4 15c-3-2-1-5 1-5-1-3 3-5 5-3 1-3 5-3 6 0 3-1 6 2 4 5l1 3', key: 'filling' }],
 ['path', { d: 'M7.5 15.5h.01M12 13.5h.01M16.5 15.5h.01', key: 'texture' }],
]);

const optionIcons: Record<string, typeof Leaf> = {starter: Salad, tacos: Taco, main: UtensilsCrossed, crispy: Flame, creamy: Soup, smoky: Flame, any: Sparkles, plant_protein: Leaf, legumes: Wheat, vegetables: Salad};

export type QuizState = { version: number; step: number; answers: Partial<Answers>; gluten: boolean | 'any' | null };
function localizedText(text: Text, locale: string) { return text[locale === 'de-DE' ? 'de' : locale === 'en-GB' ? 'en' : 'pt']; }

export function FinderExperience({ config, refreshConfig, menuUrl = '/menu' }: {config: Configuration; menuUrl?: string; refreshConfig?: () => void}) {
 const { t } = useTranslation('mealFinder');
 const locale = resolvedLocale();
 const location = useLocation();
 const navigate = useNavigate();
 const questions = config.questions;
 const steps = ['dietary', ...questions.map(q => q.id)];
 const total = steps.length;
 const stored = location.state?.mealFinder as QuizState | undefined;
 const validStored = stored?.version === config.version && Number.isInteger(stored.step)
   && stored.step >= 0 && stored.step <= total
   && (stored.step === 0 || typeof stored.gluten === 'boolean' || stored.gluten === 'any')
   && stored.answers && Object.entries(stored.answers).every(([key,value]) =>
     questions.some(q => q.id === key && q.options.some(o => o.id === value)))
   && questions.slice(0, Math.max(0, stored.step - 1)).every(q => stored.answers[q.id]);
 const state: QuizState = validStored ? stored : {version: config.version, step: 0, answers: {}, gluten: null};
 const {step, answers, gluten} = state;
 const requiresGlutenFree = gluten === true;
 const [loaded, setLoaded] = useState<{key: string; result: RecommendationResult} | null>(null);
 const [failure, setFailure] = useState<{key: string; outdated: boolean} | null>(null);
 const [retry, setRetry] = useState(0);
 const heading = useRef<HTMLHeadingElement>(null);
 const complete = step === total;
 const requestKey = JSON.stringify([config.version, answers, gluten, locale, retry, location.key]);
 const result = loaded?.key === requestKey ? loaded.result : null;
 const error = failure?.key === requestKey ? failure : null;
 function go(patch: Partial<QuizState>, replace = false) {
   navigate(location.pathname + location.search + location.hash, { state: {...location.state, mealFinder: {...state, ...patch}}, replace });
 }
 useEffect(() => { heading.current?.focus({preventScroll: true}); window.scrollTo(0, 0); }, [step, locale]);
 useEffect(() => {
   if (!complete) return;
   const controller = new AbortController();
   mealFinderService.recommend({version: config.version, answers: answers as Answers, restrictions: requiresGlutenFree ? ['gluten_free'] : [], locale}, controller.signal).then(data => {
     if (!controller.signal.aborted) setLoaded({key: requestKey, result: data});
   }).catch((err: unknown) => {
     if (!controller.signal.aborted) setFailure({key: requestKey, outdated: (err as {status?: number}).status === 409});
   });
   return () => controller.abort();
   // requestKey includes every request input. Aborted generations never commit.
   // eslint-disable-next-line react-hooks/exhaustive-deps
 }, [complete, requestKey]);
 const reset = () => { setLoaded(null); setFailure(null); setRetry(n => n + 1); go({step: 0, answers: {}, gluten: null}); if (error?.outdated) refreshConfig?.(); };
 function card(match: Match, featured = false) {
   return <div className={`mf-match${featured ? ' mf-match-featured' : ''}`} key={match.product.id}>
     <ProductCard product={toDomain<Product>(match.product)} onSelect={() => navigate(`/product/${match.product.id}`)} />
     <div className="mf-match-copy">
       {featured && <><span className="mf-eyebrow"><Sparkles size={15} aria-hidden="true" />{t('pickedForYou')}</span><h3>{t('whyMatch')}</h3></>}
       <ul className="mf-reasons">{match.reasons.map(reason => <li key={reason}><Check size={17} aria-hidden="true" /><span>{t(`reason_${reason}`)}</span></li>)}</ul>
     </div>
     {featured && <Link className="mf-details bf-action bf-action--secondary" to={`/product/${match.product.id}`}>{t('details')}<ArrowRight size={18} aria-hidden="true" /></Link>}
   </div>;
 }
 function choose(selection: Pick<QuizState, 'answers'> & Partial<Pick<QuizState, 'gluten'>>) {
   // Keep the selected answer on the preceding history entry as well.
   go(selection, true);
   go({...selection, step: step + 1});
 }
 const question = questions[step - 1];
 const dietary = step === 0;
 const previous = questions.slice(0, Math.max(0, step - 1));
 const choices = requiresGlutenFree ? config.gluten_free_choices?.filter(choice =>
   previous.every(q => choice[q.id] === answers[q.id])) : undefined;
 const options = dietary
   ? ([
       {id: 'yes', value: true, label: t('glutenYes'), Icon: ShieldCheck},
       {id: 'no', value: false, label: t('glutenNo'), Icon: UtensilsCrossed},
       {id: 'any', value: 'any', label: t('glutenAny'), Icon: Sparkles},
     ] as const).map(({value, ...option}) => ({
       ...option,
       selected: gluten === value,
       select: () => choose({gluten: value, answers: gluten === value ? answers : {}}),
     }))
   : question?.options.filter(option =>
       !choices || choices.some(choice => choice[question.id] === option.id)
     ).map(option => ({
       id: option.id,
       label: localizedText(option.label, locale),
       Icon: optionIcons[option.id] ?? Leaf,
       selected: answers[question.id] === option.id,
       select: () => choose({answers: {
         ...Object.fromEntries(previous.map(q => [q.id, answers[q.id]])),
         [question.id]: option.id,
       }}),
     }));
 return <div className={`mf-experience${complete ? ' mf-experience-results' : ''}`}>
     {!complete && <section className="mf-question-panel" aria-labelledby="mf-question">
       <div className="mf-progress-heading"><span className="mf-eyebrow">{t('yourTaste')}</span><span role="status">{t('step', {current: step + 1, total})}</span></div>
       <progress value={step + 1} max={total} aria-label={t('step', {current: step + 1, total})} />
       <ol className="mf-steps" aria-hidden="true">{steps.map((id,index) => <li key={id} className={index === step ? 'is-current' : index < step ? 'is-done' : ''}><span>{index < step ? <Check size={13} /> : `0${index + 1}`}</span>{t(`step_${id}`)}</li>)}</ol>
       {options.length === 0 ? <div className="mf-state">
         <h2 id="mf-question" tabIndex={-1} ref={heading}>{t('noGlutenMatches')}</h2>
         <Link className="mf-secondary bf-action bf-action--secondary" to="/contact">{t('contact')}</Link>
       </div> : <>
       <div className="mf-host" key={steps[step]}>
         <Paulo className="mf-portrait" expression={dietary ? 'welcome' : question.id === 'course' ? 'thinking' : question.id === 'style' ? 'curious' : 'wink'} />
         <div className="mf-speech">
           <span className="mf-eyebrow">Paulo</span>
           <h2 id="mf-question" tabIndex={-1} ref={heading}>{dietary ? t('dietary') : localizedText(question.label, locale)}</h2>
           <p className={dietary ? 'mf-gluten-help' : 'mf-hint'}>{dietary ? t('glutenHelp') : t(`guide_${question.id}`)}</p>
         </div>
       </div>
       <div className="mf-options">
         {options.map(({id, label, Icon, selected, select}) => (
           <button className="bf-action bf-action--secondary" key={id} aria-pressed={selected} onClick={select}>
             <span className="mf-option-icon"><Icon size={25} aria-hidden="true" /></span>
             <span className="mf-option-label">{label}</span>
             <span className="mf-option-arrow" aria-hidden="true">{selected ? <Check size={19} /> : <ArrowRight size={19} />}</span>
           </button>
         ))}
       </div>
       {dietary && <p className="mf-safety"><ShieldCheck size={18} aria-hidden="true" /><span>{t('safety')}</span></p>}
       </>}
     </section>}
     {complete && <section className="mf-results" aria-busy={!result && !error}>
       <div className="mf-host mf-result-heading">
         <Paulo className="mf-portrait" expression={result?.best ? 'delighted' : error || result ? 'curious' : 'thinking'} />
         <div className="mf-speech" aria-live="polite">
           <span className="mf-eyebrow">Paulo</span>
           <h2 tabIndex={-1} ref={heading}>{error || (result && !result.best) ? t('yourChoices') : result ? t('guide_result') : t('loading')}</h2>
         </div>
       </div>
       <ul className="mf-answer-summary" aria-label={t('yourChoices')}>{questions.map(q => {const option = q.options.find(o => o.id === answers[q.id]); return option ? <li key={q.id}>{localizedText(option.label, locale)}</li> : null;})}{requiresGlutenFree && <li>{t('gluten')}</li>}</ul>
       {error ? <div className="mf-state" role="alert"><ChefHat size={32} aria-hidden="true" /><p>{t(error.outdated ? 'outdated' : 'error')}</p><button className="mf-secondary bf-action bf-action--secondary" onClick={error.outdated ? reset : () => setRetry(n => n + 1)}>{t(error.outdated ? 'restart' : 'retry')}</button></div> : !result ? <div className="mf-loading" role="status"><span className="mf-loading-icon"><UtensilsCrossed size={32} aria-hidden="true" /></span><p>{t('loading')}</p></div> : <>
         {result.closest && <p className="mf-closest"><Sparkles size={18} aria-hidden="true" />{t('closest')}</p>}
         {result.best ? <>
           <div className="mf-best">{card(result.best, true)}</div>
           {!!(result.alternatives ?? []).length && <section className="mf-alternatives"><div className="mf-section-heading"><h3>{t('alternatives')}</h3><Sparkles size={20} aria-hidden="true" /></div><div className="mf-grid">{(result.alternatives ?? []).map(match => card(match))}</div></section>}
         </> : <div className="mf-state"><Salad size={36} aria-hidden="true" /><p>{t('empty')}</p><Link className="mf-secondary bf-action bf-action--secondary" to="/contact">{t('contact')}</Link></div>}
         <p className="mf-safety"><ShieldCheck size={18} aria-hidden="true" /><span>{t('safety')}</span></p>
       </>}
     </section>}
     {step > 0 && <div className="mf-actions"><button className="bf-action bf-action--secondary bf-action--compact" onClick={() => go({step: step - 1})}><ArrowLeft size={17} aria-hidden="true" />{t('back')}</button><button className="bf-action bf-action--secondary bf-action--compact" onClick={reset}><RotateCcw size={16} aria-hidden="true" />{t('restart')}</button></div>}
   <div className={`mf-conversion${complete && result?.best ? ' mf-conversion-ready' : ''}`}>
     {complete && result?.best && <div className="mf-conversion-copy"><span className="mf-eyebrow">BoneFree · Costa da Caparica</span><h3>{t('tableTitle')}</h3><p>{t('tableCopy')}</p></div>}
     <div className="mf-conversion-links"><Link className={complete && result?.best ? 'mf-primary bf-action' : 'mf-secondary bf-action bf-action--secondary'} to="/reservations">{t('reserve')}<ArrowRight size={17} aria-hidden="true" /></Link><Link className="mf-text-link" to={menuUrl}>{t('menu')}</Link></div>
   </div>
 </div>;
}

export default function MealFinder() {
 return <><Navbar /><MealFinderContent /></>;
}

export function MealFinderContent({menuUrl = '/menu'}: {menuUrl?: string}) {
 const {t} = useTranslation('mealFinder');
 const [config, setConfig] = useState<Configuration | null>(null);
 const [error, setError] = useState(false);
 const [retry, setRetry] = useState(0);
 useEffect(() => {
   const controller = new AbortController();
   mealFinderService.config(controller.signal).then(data => {if (!controller.signal.aborted) {setConfig(data); setError(false);}}).catch(() => {if (!controller.signal.aborted) setError(true);});
   return () => controller.abort();
 }, [retry]);
 return <main className="meal-finder"><header className="mf-page-header"><Link className="mf-text-link" to={menuUrl}><ArrowLeft size={17} aria-hidden="true" />{t('menu')}</Link><h1 className="visually-hidden">{t('title')}</h1></header>{error ? <div className="mf-state" role="alert"><p>{t('error')}</p><button className="mf-secondary bf-action bf-action--secondary" onClick={() => setRetry(n => n + 1)}>{t('retry')}</button></div> : config?.enabled ? <FinderExperience menuUrl={menuUrl} config={config} key={config.version} refreshConfig={() => setRetry(n => n + 1)} /> : <div className="mf-state" role="status"><ChefHat size={32} aria-hidden="true" /><p>{t(config ? 'disabled' : 'loading')}</p></div>}{!config?.enabled && <div className="mf-conversion"><Link className="mf-primary bf-action" to="/reservations">{t('reserve')}</Link><Link to={menuUrl}>{t('menu')}</Link></div>}</main>;
}
