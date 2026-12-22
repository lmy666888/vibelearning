from collections import Counter
from app.cs.models import JudgeVerdict

def compare(problem_id, actual, expected, original):
    if type(actual) is not list or len(actual)>64 or any(type(v) is not int or not -999<=v<=999 for v in actual):
        return JudgeVerdict.WRONG_ANSWER
    if problem_id=='min-heap':
        ok=len(actual)==len(original) and Counter(actual)==Counter(original) and all(actual[(i-1)//2]<=actual[i] for i in range(1,len(actual)))
    else:ok=actual==list(expected)
    return JudgeVerdict.ACCEPTED if ok else JudgeVerdict.WRONG_ANSWER

def aggregate(verdicts):
    # Infrastructure failure never becomes a student Wrong Answer.
    if JudgeVerdict.INTERNAL_ERROR in verdicts:return JudgeVerdict.INTERNAL_ERROR
    return next((v for v in verdicts if v!=JudgeVerdict.ACCEPTED),JudgeVerdict.ACCEPTED)
