"""Trusted pure shape helpers, also imported by the remote harness source bundle.

These helpers never execute source, load modules selected by clients or invoke subprocesses.
"""
class ListNode:
    def __init__(self, val=0, next=None):
        self.val, self.next = val, next

class TreeNode:
    def __init__(self, val=0, left=None, right=None):
        self.val, self.left, self.right = val, left, right

def integer(value):
    if type(value) is not int or not -999<=value<=999:
        raise ValueError('Expected bounded integer')
    return value

def build_list(values):
    nodes=[ListNode(integer(v)) for v in values]
    for a,b in zip(nodes,nodes[1:]):a.next=b
    return nodes[0] if nodes else None

def serialize_list(head):
    result=[];seen=set()
    while head is not None:
        if type(head) is not ListNode or id(head) in seen or len(result)>=64:
            raise ValueError('Returned list is cyclic, oversized or has invalid nodes')
        seen.add(id(head));result.append(integer(head.val));head=head.next
    return result

def build_tree(values):
    if type(values) is not list or len(values)>64:raise ValueError('Tree needs at most 64 level-order entries')
    for v in values:
        if v is not None:integer(v)
    if not values:return None
    if values[0] is None:
        if any(v is not None for v in values[1:]):raise ValueError('Null root has descendants')
        return None
    root=TreeNode(values[0]);queue=[(root,1)];offset=1
    for node,depth in queue:
        for side in ('left','right'):
            if offset>=len(values):break
            value=values[offset];offset+=1
            if value is None:continue
            if depth>=16:raise ValueError('Tree depth exceeds 16')
            child=TreeNode(value);setattr(node,side,child);queue.append((child,depth+1))
    if any(v is not None for v in values[offset:]):raise ValueError('Unreachable tree entries')
    return root

def traversal(root,order):
    if root is None:return []
    left=traversal(root.left,order);right=traversal(root.right,order)
    return {'preorder':[root.val]+left+right,'inorder':left+[root.val]+right,'postorder':left+right+[root.val]}[order]
