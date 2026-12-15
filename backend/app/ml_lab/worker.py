"""Trusted local artifacts only. Run with the original interpreter and -I, never upload pickle."""
import hashlib, importlib.metadata, io, json, math, sys, warnings
from pathlib import Path

CONTRACT = json.loads(Path(__file__).with_name('contract.json').read_text())

def verify(root):
    if list(sys.version_info[:3]) != CONTRACT['python']:
        raise ValueError('python_version_mismatch')
    actual = {name: importlib.metadata.version(name) for name in CONTRACT['dependencies']}
    if actual != CONTRACT['dependencies']:
        raise ValueError('dependency_version_mismatch')
    blobs = {}
    for rel, expected in CONTRACT['files'].items():
        path = root / rel
        if path.is_symlink() or not path.is_file() or not path.resolve().is_relative_to(root):
            raise ValueError('artifact_path_invalid')
        content = path.read_bytes()
        if hashlib.sha256(content).hexdigest() != expected:
            raise ValueError('artifact_integrity_failed')
        # Deserialize exactly the bytes just verified, avoiding a reopen race.
        if rel.endswith('.joblib') or rel.endswith('.json'):
            blobs[rel] = content
    return blobs, actual

def clean(value):
    if not isinstance(value,type) and hasattr(value, 'tolist'): return clean(value.tolist())
    if isinstance(value, dict): return {str(k): clean(v) for k,v in value.items()}
    if isinstance(value, (list,tuple)): return [clean(v) for v in value]
    if value is None or isinstance(value,(str,bool,int,float)): return value
    return str(value)

def validate(data, texts):
    if set(data) != {'operation','features','problem_id'}: raise ValueError('invalid_request')
    features = data['features']
    if not isinstance(features,list) or len(features)!=6: raise ValueError('invalid_features')
    for value, rule in zip(features, CONTRACT['features']):
        if isinstance(value,bool) or not isinstance(value,(int,float)) or not math.isfinite(value): raise ValueError('invalid_features')
        if not rule['minimum'] <= value <= rule['maximum'] or (rule['integer'] and value != int(value)): raise ValueError('feature_out_of_range')
    if features[4] not in (.25,.5,.75): raise ValueError('invalid_difficulty')
    if data['problem_id'] not in texts: raise ValueError('unknown_problem')
    return features

def policy(risk):
    mode = 'Foundation' if risk >= .65 else 'Visualization' if risk >= .4 else 'Mastery'
    return {'mode':mode,'recommended_difficulty':'introductory' if risk>=.4 else 'intermediate','advisory_only':True,'certified_mastery':False}

def run(root, data):
    blobs, versions = verify(root)
    # No scientific imports/deserialization before compatibility and integrity checks.
    import joblib
    import numpy as np
    from sklearn.exceptions import InconsistentVersionWarning
    warnings.simplefilter('error', InconsistentVersionWarning)
    texts = json.loads(blobs['inputs/problem_text.json'])
    operation = data.get('operation')
    if operation not in ('inventory','predict'): raise ValueError('invalid_operation')
    features = validate(data,texts) if operation=='predict' else None
    evaluation = json.loads(blobs['evidence/ml_evaluation.json'])
    models=[]
    for rel in sorted(k for k in blobs if k.endswith('.joblib')):
        model_id=Path(rel).stem;split,kind=model_id.split('-',1)
        model=joblib.load(io.BytesIO(blobs[rel]))
        transformer=model.named_steps['features'];estimator=model.named_steps['model']
        names=transformer.get_feature_names_out().tolist()
        if model.n_features_in_ != 7 or len(names)!=estimator.n_features_in_: raise ValueError('model_contract_mismatch')
        item={'id':model_id,'split':split,'kind':kind,'version':CONTRACT['version']+'@'+CONTRACT['files'][rel][:12],'sha256':CONTRACT['files'][rel],'integrity':'VERIFIED','architecture':['7-column input (6 behavior + frozen teaching text)','ColumnTransformer', 'StandardScaler on columns 0–5']+(['TF-IDF on column 6 → concatenate'] if 'hybrid' in kind else ['Drop text column 6'])+[type(estimator).__name__],'preprocessing':{'fitted_training_rows':int(transformer.named_transformers_['behavior'].n_samples_seen_),'scaler_mean':transformer.named_transformers_['behavior'].mean_.tolist(),'scaler_scale':transformer.named_transformers_['behavior'].scale_.tolist()},'hyperparameters':clean(estimator.get_params(deep=False)),'feature_names':names,'evaluation':evaluation['results'][split][kind]}
        if 'hybrid' in kind:
            vectorizer=transformer.named_transformers_['text']
            item['preprocessing']['tfidf']=clean(vectorizer.get_params(deep=False))
        if hasattr(estimator,'coef_'):
            item['coefficients']=[{'feature':n,'coefficient':float(v)} for n,v in zip(names,estimator.coef_[0])]
            item['intercept']=estimator.intercept_.tolist()
        if hasattr(estimator,'feature_importances_'):
            item['feature_importance']=[{'feature':n,'importance':float(v)} for n,v in zip(names,estimator.feature_importances_)]
            item['trees']=[{'index':i,'depth':tree.get_depth(),'nodes':tree.tree_.node_count,'leaves':tree.get_n_leaves()} for i,tree in enumerate(estimator.estimators_)]
        if features is not None:
            probability=float(model.predict_proba(np.array([[*features,texts[data['problem_id']]]],dtype=object))[0,list(estimator.classes_).index(1)])
            item['prediction']={'failure_probability':probability,'class':int(probability>=.5),'threshold':.5,'policy':policy(probability)}
        models.append(item)
    return {'models':models,'contract':CONTRACT,'dependencies':versions,'problems':list(texts),'evaluation_notes':{'calibration':evaluation['calibration'],'text':evaluation['text_limitations'],'pr_auc':'average_precision_score, not trapezoidal PR area','positive_class':'1 = synthetic next-exercise failure','confusion_matrix_order':'rows actual [0,1], columns predicted [0,1]'},'input':{'features':features,'problem_id':data.get('problem_id')} if features is not None else None,'warnings':['Experimental synthetic data only. No validated real-world student prediction.','Policy thresholds 0.40 and 0.65 are illustrative; Mastery is a practice mode, not certification.','Read-only research inspection. Inputs and predictions are not persisted or synchronized to user accounts.']}

if __name__=='__main__':
    try:
        result=run(Path(sys.argv[1]).resolve(),json.loads(sys.stdin.buffer.read(16385)))
        print(json.dumps({'ok':True,'result':clean(result)},allow_nan=False))
    except Exception as exc:
        # Never relay arbitrary pickle / filesystem / interpreter exception details.
        allowed={'python_version_mismatch','dependency_version_mismatch','artifact_path_invalid','artifact_integrity_failed','invalid_request','invalid_features','feature_out_of_range','invalid_difficulty','unknown_problem','invalid_operation','model_contract_mismatch'}
        code=str(exc) if isinstance(exc,ValueError) and str(exc) in allowed else 'model_runtime_unavailable'
        print(json.dumps({'ok':False,'error':code}));sys.exit(1)
