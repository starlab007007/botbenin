import type { WaouhResultCard } from './WaouhProductCard';
import type { GuidedKind } from '@/lib/waouh/guidedAsk';
import { priorityFacts } from '@/lib/waouh/priorityFacts';
/** Une case par information connue ; les inconnues tiennent sur une seule ligne. */
export function WaouhPriorityFacts({result,kind,query}:{result:WaouhResultCard;kind?:GuidedKind;query?:string|null}){
 const facts=priorityFacts(result,kind,query);
 const known=facts.filter(f=>!f.missing), missing=facts.filter(f=>f.missing);
 return <>
  {known.length>0&&<dl className="wsl-priority-facts" aria-label="Informations essentielles">{known.map(f=><div key={f.label}><dt>{f.label}</dt><dd>{f.value}</dd></div>)}</dl>}
  {missing.length>0&&<p className="wsl-facts-missing">À demander : {missing.map(f=>f.label.toLocaleLowerCase('fr-FR')).join(', ')}</p>}
 </>;
}
