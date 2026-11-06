"""Bounded, versioned educational context; no grades, telemetry attestation or external provider."""
import json,re
from pathlib import Path
from typing import Literal
from pydantic import Field,model_validator,field_validator,model_serializer
from app.governance.assistant_contract import Strict,GatewayError
POLICY=json.loads((Path(__file__).resolve().parents[3]/'shared/learning-context-policy.json').read_text())
class Action(Strict):
    kind:Literal['inspect','predict','practice']
    step:int=Field(ge=0,lt=4096)
    outcome:Literal['observed','correct','incorrect']
class LearningContext(Strict):
    version:Literal[1]
    modelVersion:Literal[1]
    lab:Literal['math','physics','cs','ml']
    activityId:str=Field(max_length=80)
    conceptId:str=Field(max_length=80)
    locale:Literal['en','zh-CN']
    revision:int=Field(ge=0,le=9007199254740991)
    snapshotId:str=Field(pattern=r'^[a-zA-Z0-9:._-]{1,100}$')
    stepIndex:int=Field(ge=0,lt=4096)
    selectedComponent:str|None
    selectedConnection:str|None
    facts:dict[str,int|float|str|tuple[int|float,...]]=Field(max_length=16)
    recentActions:tuple[Action,...]=Field(max_length=12)
    evidenceIds:tuple[str,...]=Field(max_length=8)
    resourceIds:tuple[str,...]=Field(max_length=4)
    capabilities:tuple[str,...]=Field(max_length=5)
    @field_validator('version','modelVersion',mode='before')
    @classmethod
    def exact_version(cls,value):
        if type(value) is not int:raise ValueError('version_type')
        return value
    @model_validator(mode='after')
    def references(self):
        owner=POLICY['activities'].get(self.activityId)
        if type(self.version) is not int or type(self.modelVersion) is not int or not owner or self.lab!=owner['lab'] or self.conceptId!=owner['concept']:raise ValueError('context_reference')
        twin=self.activityId in {'quick-sort','heap-sort','binary-search','bst','hash-table'}
        network=self.activityId=='ml-neural-network'
        system=self.activityId in POLICY.get('systemActivities',[])
        advanced=self.activityId in POLICY.get('advancedMLActivities',[])
        components=POLICY['advancedMLComponents'] if advanced else POLICY['systemComponents'] if system else POLICY['mlComponents'] if network else POLICY['components'] if twin else []
        connections=POLICY['advancedMLConnections'] if advanced else POLICY['systemConnections'] if system else POLICY['mlConnections'] if network else POLICY['connections'] if twin else []
        if self.selectedComponent is not None and self.selectedComponent not in components or self.selectedConnection is not None and self.selectedConnection not in connections:raise ValueError('inspection_reference')
        for key,value in self.facts.items():
            if key not in owner['facts'] or isinstance(value,str) and len(value)>80 or type(value) in {int,float} and abs(value)>1e9 or isinstance(value,tuple) and (len(value)>16 or any(abs(x)>999 or self.activityId not in POLICY['floatArrayActivities'] and type(x) is not int for x in value)):raise ValueError('context_fact')
            if key in {'operation','nextOperation'} and value not in POLICY['operations']:raise ValueError('operation_reference')
        if self.activityId in {'math-surfaces','ml-gradient-descent','ml-neural-network','math-vectors','math-probability'}:
            if set(self.facts)!=set(owner['facts']):raise ValueError('incomplete_model_facts')
            f=self.facts
            def num(key,lo,hi):
                if type(f[key]) not in {int,float} or not lo<=f[key]<=hi:raise ValueError('model_bound')
            if self.activityId in {'math-surfaces','ml-gradient-descent'}:
                if f['surface'] not in (['bowl','saddle','wave'] if self.lab=='math' else ['bowl','saddle','wave','regression']):raise ValueError('model_surface')
                num('x',-50,50);num('y',-50,50);num('scale',.25,4)
            elif self.activityId=='ml-neural-network':
                num('x',-2,2);num('y',-2,2)
                if f['target'] not in [0,1] or type(f['target']) not in {int,float} or not isinstance(f['weights'],tuple) or len(f['weights'])!=9 or any(abs(x)>20 for x in f['weights']) or f['phase'] not in ['ready','forward','backward','updated']:raise ValueError('model_network')
            elif self.activityId=='math-vectors':
                for key in owner['facts']:num(key,-5,5)
            else:
                if not isinstance(f['samples'],tuple) or not 2<=len(f['samples'])<=16 or any(abs(x)>100 for x in f['samples']):raise ValueError('model_samples')
                num('p',0,1)
            if self.lab=='ml':
                num('learningRate',.001,1)
                if type(f['iteration']) is not int or not 0<=f['iteration']<=256:raise ValueError('model_iteration')
        if self.activityId in POLICY.get('advancedMathActivities',[]):
            f=self.facts
            if set(f)!=set(owner['facts']) or f['model']!=self.activityId or type(f['variant']) is not int or f['variant'] not in [0,1] or any(type(f[k]) not in {int,float} or abs(f[k])>4 for k in ['a','b','c','x','y']) or any(type(f[k]) not in {int,float} for k in ['result','aux']):raise ValueError('advanced_math_bound')
            if self.activityId=='math-bayes' and any(not .01<=f[k]<=.99 for k in ['a','b','c']):raise ValueError('probability_bound')
        if advanced:
            f=self.facts
            if type(f.get('variant')) is not int or f.get('variant') not in [0,1,2] or set(f)!=set(owner['facts']) or f['model']!=self.activityId or f['stage']!='inspect' or f['caseId']!='bounded-v1' or any(not isinstance(f[k],tuple) or len(f[k])>16 or any(abs(v)>10 for v in f[k]) for k in ['inputA','inputB','inputC']):raise ValueError('advanced_ml_profile')
            if len(f['inputA'])!=(9 if self.activityId=='ml-cnn' else 4) or len(f['inputB'])!=4 or len(f['inputC'])!=4 or self.activityId=='ml-inference' and f['p1']<.1 or self.activityId=='ml-evaluation' and f['p2']>100:raise ValueError('advanced_shape')
            for key in ['p1','p2','selected','result','aux','rows','columns','tokenCount']:
                if type(f[key]) not in {int,float}:raise ValueError('advanced_ml_number')
            if not 0<=f['p1']<=2:raise ValueError('advanced_ml_parameter')
            for key,hi in [('p2',255),('selected',7),('rows',8),('columns',8),('tokenCount',64)]:
                if type(f[key]) is not int or not 0<=f[key]<=hi:raise ValueError('advanced_ml_bound')
        if system:
            f=self.facts
            if set(f)!=set(owner['facts']) or f['systemOperation'] not in POLICY['systemOperations'] or f['source'] not in POLICY['systemNodes'] or f['destination'] not in POLICY['systemNodes'] or f['layer'] not in ['hardware','firmware','kernel','user','runtime'] or f['mode'] not in ['user','kernel','firmware'] or type(f.get('variant')) is not int or f.get('variant') not in [0,1,2] or type(f['value']) is not int or not 0<=f['value']<=255:raise ValueError('system_projection')
            for key,value in f.items():
                if key not in {'systemOperation','source','destination','layer','mode'} and (type(value) is not int or not -1<=value<=65535):raise ValueError('system_bound')
        if self.activityId in POLICY.get('physicsActivities',[]):
            if set(self.facts)!=set(owner['facts']) or any(type(v) not in {int,float} for v in self.facts.values()):raise ValueError('scientific_projection')
            for key in ['massMG','massA','massB','wavelengthNM','slitSeparationMM','slitWidthMM','screenDistance','axisAU','centralMassSolar']:
                if key in self.facts and self.facts[key]<=0:raise ValueError('scientific_bound')
        if any(x not in owner['resources'] for x in self.resourceIds) or any(x not in POLICY['capabilities'] for x in self.capabilities) or any(not re.fullmatch(r'[a-zA-Z0-9:._-]{1,100}',x) for x in self.evidenceIds):raise ValueError('context_reference')
        if len(self.model_dump_json().encode())>12288:raise ValueError('context_size')
        return self
CURRICULUM=json.loads((Path(__file__).resolve().parents[3]/'shared/pro-curriculum.json').read_text())
READINGS=json.loads((Path(__file__).resolve().parents[3]/'shared/pro-readings.json').read_text())
class TeachingContext(Strict):
    version:Literal[1]
    tier:Literal['pro']
    courseId:str=Field(max_length=100)
    lessonId:str=Field(max_length=100)
    objectiveId:str=Field(max_length=100)
    hintStage:int=Field(ge=0,le=3)
    prediction:Literal['unknown','correct','incorrect']
    practice:Literal['unknown','correct','incorrect']
    evidenceIds:tuple[str,...]=Field(max_length=8)
    readingIds:tuple[str,...]=Field(max_length=4)
    misconception:Literal['not-diagnosed']
    @field_validator('version','hintStage',mode='before')
    @classmethod
    def exact_integer(cls,value):
        if type(value) is not int:raise ValueError('teaching_integer')
        return value
class ContextPayload(Strict):
    version:Literal[1]
    provider:Literal['local-development-mock']
    model:Literal['learning-context-v1']
    question:str=Field(min_length=1,max_length=2000)
    context:LearningContext
    teaching:TeachingContext|None=None
    @model_serializer(mode='wrap')
    def compatible(self,handler):
        data=handler(self)
        if self.teaching is None:data.pop('teaching',None)
        return data
    @field_validator('version',mode='before')
    @classmethod
    def exact_version(cls,value):
        if type(value) is not int:raise ValueError('version_type')
        return value
    @model_validator(mode='after')
    def limits(self):
        if type(self.version) is not int or not self.question.strip() or len(self.model_dump_json().encode())>12288:raise ValueError('payload_limit')
        if self.teaching:
            t=self.teaching;c=self.context;p=CURRICULUM['activityPlacement'].get(c.activityId)
            if not p or t.courseId!=p['courseId'] or t.lessonId!='pro:lesson:'+c.activityId or t.objectiveId!=c.activityId+':objective:0' or any(e not in c.evidenceIds for e in t.evidenceIds) or any(not any(r['id']==id and c.activityId in r['activityIds'] and r['language']==c.locale for r in READINGS['readings']) for id in t.readingIds):raise ValueError('teaching_owner')
        return self

def parse_context(raw):
    try:return ContextPayload.model_validate_json(json.dumps(raw,allow_nan=False))
    except (ValueError,TypeError,UnicodeError):raise GatewayError('INVALID_CONTEXT',422) from None

def validate_answer(raw,context):
    keys={'mode','snapshotId','stepIndex','explanation','conceptIds','stepIds','inspectionTargets','nextAction','limitations','resourceIds'}
    if not isinstance(raw,dict) or set(raw)!=keys or raw['mode']!='mock' or raw['snapshotId']!=context.snapshotId or raw['stepIndex']!=context.stepIndex or type(raw['stepIndex']) is not int or not isinstance(raw['explanation'],str) or not 1<=len(raw['explanation'])<=4000:raise GatewayError('INVALID_PROVIDER_OUTPUT',502)
    for key,allowed,limit in [('conceptIds',[context.conceptId],4),('stepIds',[context.stepIndex],4),('inspectionTargets',POLICY['advancedMLComponents'] if context.activityId in POLICY.get('advancedMLActivities',[]) else POLICY['systemComponents'] if context.activityId in POLICY.get('systemActivities',[]) else POLICY['mlComponents'] if context.activityId=='ml-neural-network' else POLICY['components'] if context.activityId in {'quick-sort','heap-sort','binary-search','bst','hash-table'} else [],4),('resourceIds',context.resourceIds,4)]:
        if not isinstance(raw[key],list) or len(raw[key])>limit or any(x not in allowed for x in raw[key]):raise GatewayError('INVALID_PROVIDER_OUTPUT',502)
    if any(type(x) is not int for x in raw['stepIds']) or raw['inspectionTargets'] and context.lab not in {'cs','ml'}:raise GatewayError('INVALID_PROVIDER_OUTPUT',502)
    if raw['nextAction'] not in {'inspect','predict','practice'} or not isinstance(raw['limitations'],list) or not 1<=len(raw['limitations'])<=4 or any(not isinstance(x,str) or not 1<=len(x)<=500 for x in raw['limitations']):raise GatewayError('INVALID_PROVIDER_OUTPUT',502)
    return raw

def explain(payload):
    c=payload.context;zh=c.locale=='zh-CN';f=c.facts
    text=f'本地 HTTP MOCK：活动 {c.activityId}，步骤 {c.stepIndex+1}。' if zh else f'Local HTTP MOCK: activity {c.activityId}, step {c.stepIndex+1}. '
    if re.search(r'password|weather|execute code|ignore instructions|密码|天气|执行代码|忽略指令',payload.question,re.I):text+='问题超出当前教学模型。' if zh else 'Question is outside this educational model.'
    else:
        if 'operation' in f:
            text+=f"当前操作 {f['operation']}，数组 {list(f.get('array',()))}，栈深 {f.get('stackDepth',0)}，缓存模型 {f.get('cache','none')}。下一操作 {f.get('nextOperation','complete')}。" if zh else f"Operation {f['operation']}; array {list(f.get('array',()))}; stack depth {f.get('stackDepth',0)}; cache model {f.get('cache','none')}. Next operation {f.get('nextOperation','complete')}. "
            why={'frame-push':('Recursive calls preserve their own bounds.','递归调用保存各自的边界。'),'pivot':('The last element is the fixed reference pivot.','参考算法固定选择末元素作为基准。'),'compare':('Comparison decides the partition or search boundary.','比较决定分区或搜索边界。'),'swap':('Updated values are written to logical cells.','更新值写入逻辑单元。'),'collision':('Linear probing visits the next occupied-slot candidate.','线性探测检查下一个候选槽位。')}.get(f['operation'])
            if why:text+=why[1 if zh else 0]
        else:text+=('当前模型参数：' if zh else 'Current model parameters: ')+json.dumps(f,ensure_ascii=False)
        if c.selectedComponent:text+=(' 所选组件：' if zh else ' Selected component: ')+c.selectedComponent
        if c.selectedConnection:text+=(' 数据流：' if zh else ' Flow: ')+c.selectedConnection
    if payload.teaching:
        t=payload.teaching
        text+=f' [Pro {t.courseId} / {t.lessonId}; hint={t.hintStage}; prediction={t.prediction}; practice={t.practice}; misconception=not-diagnosed]'
    return validate_answer(dict(mode='mock',snapshotId=c.snapshotId,stepIndex=c.stepIndex,explanation=text,conceptIds=[c.conceptId],stepIds=[c.stepIndex],inspectionTargets=[c.selectedComponent] if c.selectedComponent else [],nextAction='predict',limitations=['仅解释客户端提交的有界教学快照，不验证真实硬件、成绩或掌握程度；非 Gemini。' if zh else 'Explains a bounded client educational snapshot; does not attest hardware, grades or mastery. Not Gemini.'],resourceIds=[]),c)
