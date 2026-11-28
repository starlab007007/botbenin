import { describe, expect, it } from 'vitest';
import { roomFlow } from '../../../../supabase/functions/_shared/waouh-room-flow';

const guidance = {
  schema: 'waouh.room_guidance.v1',
  status: 'active',
  title: 'Relire les conditions',
  actor_label: 'À vous',
  action: 'review',
  steps: [
    {id: 'search', label: 'Recherche', state: 'complete'},
    {id: 'agreement', label: 'Accord', state: 'current'},
    {id: 'fulfilment', label: 'Réception', state: 'upcoming'},
  ],
};

describe('room flow projection', () => {
  it('uses the latest recorded meaningful event and the next server step', () => {
    expect(roomFlow({guidance, events: [{event_type:'delegate'},{event_type:'propose'},{event_type:'unknown'}]})).toEqual({
      schema: 'waouh.room_flow.v1',
      done: 'Proposition enregistrée',
      current: 'Les conditions sont prêtes',
      actor: 'À vous',
      action_label: null,
      next: 'Organiser la suite',
    });
  });

  it('leaves an obstructed room without a future action', () => {
    expect(roomFlow({guidance: {...guidance, status: 'blocked', action: null, title: 'Dossier à vérifier'}}))
      .toMatchObject({done: 'Échange ouvert', current: 'Dossier à vérifier', next: null});
    expect(roomFlow({})).toBeNull();
  });

  it('distinguishes asking for the last confirmation from completion', () => {
    const closure = {...guidance, phase: 'closure', actor: 'counterparty', action: null, title: 'Dernière confirmation attendue'};
    expect(roomFlow({guidance:closure})).toMatchObject({current: 'En attente de l’autre partie', action_label: null});
    expect(roomFlow({guidance:{...closure, status:'completed', action:'rating'}}))
      .toMatchObject({current: 'Échange clôturé', actor:'', next:null, action_label: 'Donner un avis'});
  });

});
