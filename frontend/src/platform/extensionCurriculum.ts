/** Additive catalog entries using the existing language-neutral domain contracts.
 * Old lesson/reassessment identities and authority remain untouched. */
import type {Localized} from './domain/contracts';
export interface ExtensionTopic {id:string;subject:'math'|'ml';name:Localized;description:Localized;objective:Localized;conceptIds:readonly string[]}
const L=(en:string,zh:string):Localized=>({en,'zh-CN':zh});
export const extensionTopics:readonly ExtensionTopic[]=[
 {id:'math-surfaces',subject:'math',name:L('Multivariable surfaces','多变量曲面'),description:L('Three analytic surfaces, partial derivatives, gradient, tangent planes and contour bands.','三个解析曲面、偏导数、梯度、切平面和等高线带。'),objective:L('Calculate the local gradient and distinguish a minimum from a saddle.','计算局部梯度，区分极小点与鞍点。'),conceptIds:['multivariable-gradient']},
 {id:'math-vectors',subject:'math',name:L('Vectors & matrices','向量与矩阵'),description:L('Two-dimensional dot products and matrix–vector transformations.','二维点积与矩阵向量变换。'),objective:L('Compute a dot product and a 2×2 linear transformation.','计算点积和 2×2 线性变换。'),conceptIds:['matrix-transform']},
 {id:'math-probability',subject:'math',name:L('Probability & statistics','概率与统计'),description:L('Finite data mean/variance and an exact two-trial Bernoulli model.','有限数据均值／方差与精确两次伯努利试验模型。'),objective:L('Distinguish population variance from sample variance and calculate independent-event probability.','区分总体与样本方差，计算独立事件概率。'),conceptIds:['discrete-statistics']},
 {id:'ml-gradient-descent',subject:'ml',name:L('Regression & gradient descent','回归与梯度下降'),description:L('Exact loss for three regression points, analytic gradients and controlled descent.','三个回归样本的精确损失、解析梯度与可控下降。'),objective:L('Predict a gradient update, compare learning rates, and distinguish a stationary point from a global optimum.','预测梯度更新，比较学习率，区分驻点与全局最优。'),conceptIds:['ml-regression','ml-loss','ml-gradient','ml-learning-rate']},
 {id:'ml-neural-network',subject:'ml',name:L('A small neural network','小型神经网络'),description:L('2→2→1 forward pass, binary loss, all nine derivatives and weight updates; generalization caution.','2→2→1 前向传播、二分类损失、全部九个偏导数与权重更新；泛化局限。'),objective:L('Trace an actual neuron and connection through forward propagation, backpropagation and a weight update.','跟踪真实神经元和连接的前向传播、反向传播与权重更新。'),conceptIds:['ml-network','ml-forward','ml-backprop','ml-weights','ml-classification','ml-generalization']}
];
export const futureMathCatalog=[
 {id:'number-theory',en:'Number theory',zh:'数论',status:'planned'},
 {id:'complex-analysis',en:'Complex analysis',zh:'复分析',status:'planned'},
 {id:'fourier-transform',en:'Fourier transform',zh:'傅里叶变换',status:'planned'},
 {id:'gaussian-elimination',en:'Gaussian elimination (linear systems)',zh:'高斯消元（线性方程组）',status:'planned'},
 {id:'gaussian-transform',en:'Gaussian integral transforms (definition needed)',zh:'高斯积分变换（需先明确定义）',status:'ambiguous-planned'},
 {id:'gauss-law',en:'Gauss’s law (Physics; a different concept)',zh:'高斯定律（物理，另一概念）',status:'planned'},
 {id:'riemann-hypothesis',en:'Riemann Hypothesis — unsolved',zh:'黎曼猜想——未解决',status:'unsolved'},
 {id:'fermats-last-theorem',en:'Fermat’s Last Theorem — proven by Wiles, completed with Taylor (1994–1995)',zh:'费马大定理——怀尔斯证明，泰勒协作完成（1994–1995）',status:'proven-not-implemented'}
] as const;
export const futureMLPath=[['Tokenization','分词'],['Embeddings','嵌入'],['Attention','注意力'],['Transformer layers','Transformer 层'],['Next-token prediction','下一 token 预测'],['Training versus inference','训练与推理'],['Fine-tuning','微调'],['Retrieval-augmented generation','检索增强生成'],['Evaluation and hallucinations','评估与幻觉']] as const;

/** Clearly unavailable curriculum; never registered as runnable models or Context owners. */
export const plannedMLCourses=[['ml-cnn','CNNs','卷积神经网络'],['ml-transformers','Transformers','Transformer'],['ml-attention','Attention','注意力'],['ml-embeddings','Embeddings','嵌入'],['ml-tokenization','Tokenization','分词'],['ml-rag','RAG','检索增强生成'],['ml-inference','LLM inference','大模型推理'],['ml-evaluation','Model evaluation','模型评估']].map(([id,en,zh])=>({id,lab:'ml' as const,name:{en,'zh-CN':zh},availability:'planned' as const,model:null}));
