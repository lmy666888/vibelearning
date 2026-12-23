/** Texts that describe a local backend or AI, reworded for the site without a server. Applied by i18n/core. */
export const staticTexts:Record<'en'|'zh-CN',Record<string,Record<string,string>>>={
 en:{
  common:{ai_panel:'Guide',journey_cs_practice:'Open browser practice. Implement solve(values), returning the reversed values. Practice Run must finish and its output must match public sample 1. No hidden tests are used.'},
  judge:{practice_boundary:'Runs editable Python in your browser, using one public sample. Nothing is sent to a server. This is not a production sandbox.',practice_comparing:'Comparing with the public sample…',
   practice_load_error:'Python could not start. Check your connection and browser version, then run it again.',
   practice_replace_note:'Replace this practice draft with the starter code?',
   practice_shortcuts:'Ctrl/Cmd+Enter: Practice Run. Python runs only in the browser; the reference animation does not trace this code.',
   practice_reference_note:'Reference Visualization replays the reviewed TypeScript algorithm. It does not trace your Python. Only public samples are compared.'},
  physics:{verified_physics_reviewed_ai:'VERIFIED PHYSICS',ai:'guide'},
  cs:{live_ai_is_disabled_for_cs_lab_no_model_request_is_sent_explanations_and_prediction_assessment_:'Explanations and prediction feedback come from the built-in trace, not from an AI model.'},
 },
 'zh-CN':{
  common:{ai_panel:'学习指南',journey_cs_practice:'打开浏览器练习，实现 solve(values) 返回反转后的值。练习运行必须完成，且输出与公开样例 1 一致。不使用隐藏测试。'},
  judge:{practice_boundary:'在你的浏览器里运行可编辑的 Python，仅使用一个公开样例，不向服务器发送任何内容。这不是生产级沙箱。',practice_comparing:'正在比较公开样例……',
   practice_load_error:'Python 未能启动。请检查网络和浏览器版本，然后重新运行。',
   practice_replace_note:'用模板代码替换当前练习草稿？',
   practice_shortcuts:'Ctrl/Cmd+Enter：练习运行。Python 仅在浏览器执行，参考动画不跟踪此代码。',
   practice_reference_note:'参考可视化回放经过审查的 TypeScript 算法，不追踪你的 Python。练习仅比较公开样例。'},
  physics:{verified_physics_reviewed_ai:'经过验证的物理模型',ai:'指南'},
  cs:{live_ai_is_disabled_for_cs_lab_no_model_request_is_sent_explanations_and_prediction_assessment_:'解释和预测反馈来自内置轨迹，不是 AI 模型生成的。'},
 },
};
