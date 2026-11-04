import {createCuratedPlatformProvider,type PlatformResourceReference} from '../platform/resourceProvider';
import {useEffect, useReducer, useState} from 'react';
import {useStore} from 'zustand';
import {useShallow} from 'zustand/react/shallow';
import {useLocale} from '../i18n/index';
import type {Answer, Snapshot} from '../assistant/core';
import {rules, analyzeEvidence} from '../intelligence/diagnosis';
import {evidence} from '../intelligence/evidence';
import {reassessment} from '../intelligence/reassessment';
import {learningFeedback} from '../intelligence/learningFeedback';
import {rankResources, transition} from './coordinator';
import {PRACTICE_EVENT} from './ports';

/** UI coordination only: original lesson/evidence/assessment engines remain authoritative.
 * Owns ephemeral loop state, subscriptions and practice navigation, not grading.
 */
export function useLearningLoop(answer: Answer, snapshot: Snapshot, onPractice: () => void) {
  const locale = useLocale();
  const [phase, send] = useReducer(transition, 'ResourcesAvailable');
  const [humanOnly, setHumanOnly] = useState(false);
  const [crossLanguage, setCrossLanguage] = useState(false);
  const [extraRows,setExtraRows]=useState<readonly PlatformResourceReference[]|null>(null);
  useEffect(()=>{let active=true;setExtraRows(null);if(answer.conceptId&&(crossLanguage||locale!==snapshot.request.language))createCuratedPlatformProvider().recommend({topicId:snapshot.request.context.topicId,conceptIds:[answer.conceptId],misconceptionIds:[],language:locale,crossLanguageOptIn:crossLanguage}).then(rows=>{if(active)setExtraRows(rows);}).catch(()=>{if(active)setExtraRows([]);});return()=>{active=false;};},[answer,locale,crossLanguage,snapshot]);
  const [showAssessment, setAssessment] = useState(false);
  const [practiceAt, setPracticeAt] = useState<number | null>(null);
  const [sessionId, setSessionId] = useState<string | null>(null);
  const [practiceUnavailable, setPracticeUnavailable] = useState(false);
  const rule = rules.find(r => r.conceptId === answer.conceptId);
  // Equal references suppress unrelated renders; original source validation still runs.
  // Eviction, expiry pruning, reset and changes to this lesson remain observable.
  const events = useStore(evidence.store, useShallow(s => s.events.filter(e => e.lessonId === rule?.lesson)));
  const sessions = useStore(reassessment.store, useShallow(s => s.sessions.filter(session => session.misconceptionId === rule?.id)));
  const rows = answer.conceptId
    ? rankResources(extraRows??answer.recommendations, answer.conceptId,
        snapshot.request.context.topicId, locale, humanOnly,crossLanguage)
    : [];
  const session = rule
    ? sessions.filter(s => s.misconceptionId === rule.id).find(s => s.id === sessionId)
      ?? sessions.filter(s => s.misconceptionId === rule.id).at(-1)
    : undefined;
  const feedback = session ? learningFeedback(session, events) : null;
  const eligible = rule
    ? analyzeEvidence(events, rule.lesson).hypotheses.some(h => h.misconceptionId === rule.id)
    : false;
  const observed = !!rule && practiceAt !== null
    && events.some(e => e.lessonId === rule.lesson && e.recordedAt >= practiceAt);

  useEffect(() => {
    if (showAssessment && phase === 'Completed' && (!session || feedback?.signal === 'insufficient')) {
      send('review');
    }
    if (showAssessment && session?.status === 'completed' && feedback?.signal !== 'insufficient') {
      send(feedback?.signal === 'repeated_correct' ? 'correct' : 'review');
    }
  }, [showAssessment, session?.status, session?.updatedAt, feedback?.signal, phase]);

  function practice() {
    // Existing UI only exposes this action for a matched rule; retain its lesson selector.
    if (!document.querySelector(`[data-learning-lesson="${rule!.lesson}"]`)) {
      setPracticeUnavailable(true);
      return;
    }
    setPracticeUnavailable(false);
    evidence.load();
    reassessment.load();
    setPracticeAt(Date.now());
    send('practice');
    document.dispatchEvent(new CustomEvent(PRACTICE_EVENT, {detail: rule!.lesson}));
    onPractice();
  }

  function assess() {
    evidence.load();
    reassessment.load();
    send('reassess');
    setAssessment(true);
  }

  return {
    locale, phase, send, humanOnly, setHumanOnly, crossLanguage, setCrossLanguage, showAssessment, setAssessment,
    practiceAt, setSessionId, practiceUnavailable, events, rule, rows, session, feedback,
    eligible, observed, practice, assess,
  };
}
