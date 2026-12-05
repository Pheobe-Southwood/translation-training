import type {
  ReciteSubjectContent,
  ReciteChapterContent,
  ReciteCardContent,
} from '../../shared/recite.js';
import { BIOELECTRONICS_RECITE_SUBJECT } from './bank-bio.js';
import { DSP_RECITE_SUBJECT } from './bank-dsp.js';
import { RECITE_FIGURES } from './figures.js';

/**
 * 知识点背诵内容库（信号与系统；同时汇总其他科目）。
 *
 * Content rules:
 *  - `title` is the only thing shown before self-assessment; it must be a
 *    knowledge-point name, never a formula or a key result.
 *  - `answer` is revealed only after an answer is recorded. It uses a small
 *    Markdown subset: paragraphs, `- ` bullets, `> ` notes, `$...$` inline math
 *    and `$$...$$` display math.
 *  - The bank is server-only; it is never imported by the client bundle.
 *
 * The formulas follow the public 《信号与系统公式总结》 handout supplied for this
 * project and standard textbook results; wording and structure are original.
 */

const r = String.raw;

const card = (id: string, title: string, answer: string): ReciteCardContent => ({
  id,
  title,
  answer,
});

const chapter = (
  id: string,
  index: number,
  title: string,
  subtitle: string,
  cards: ReciteCardContent[]
): ReciteChapterContent => ({ id, index, title, subtitle, cards });

// --- 01 数学基础 -----------------------------------------------------------

const mathCards: ReciteCardContent[] = [
  card(
    'ss-math-aux-angle',
    '同频正弦的合成（辅助角公式）',
    r`公式（$A>0$）：
$$A\cos(\omega_0t)+B\sin(\omega_0t)=\sqrt{A^2+B^2}\cos\left(\omega_0t-\arctan\frac{B}{A}\right)$$
- 合成振幅：$\sqrt{A^2+B^2}$。
- 合成初相：$-\arctan(B/A)$。
> 若 $A<0$，先用 $-\cos$ 或加 $\pi$ 把余弦项系数化为正，再套公式。`
  ),
  card(
    'ss-math-double-angle',
    '二倍角公式',
    r`降幂公式：
$$\sin^2\alpha=\frac{1-\cos2\alpha}{2},\qquad \cos^2\alpha=\frac{1+\cos2\alpha}{2}$$
二倍角：
$$\sin2\alpha=2\sin\alpha\cos\alpha$$
$$\cos2\alpha=\cos^2\alpha-\sin^2\alpha=1-2\sin^2\alpha=2\cos^2\alpha-1$$`
  ),
  card(
    'ss-math-sum-angle',
    '和角与差角公式',
    r`$$\sin(\alpha\pm\beta)=\sin\alpha\cos\beta\pm\cos\alpha\sin\beta$$
$$\cos(\alpha\pm\beta)=\cos\alpha\cos\beta\mp\sin\alpha\sin\beta$$`
  ),
  card(
    'ss-math-product-to-sum',
    '积化和差公式',
    r`$$\sin\alpha\cos\beta=\frac12\left[\sin(\alpha+\beta)+\sin(\alpha-\beta)\right]$$
$$\cos\alpha\sin\beta=\frac12\left[\sin(\alpha+\beta)-\sin(\alpha-\beta)\right]$$
$$\cos\alpha\cos\beta=\frac12\left[\cos(\alpha+\beta)+\cos(\alpha-\beta)\right]$$
$$\sin\alpha\sin\beta=-\frac12\left[\cos(\alpha+\beta)-\cos(\alpha-\beta)\right]$$`
  ),
  card(
    'ss-math-sum-to-product',
    '和差化积公式',
    r`$$\sin\alpha+\sin\beta=2\sin\frac{\alpha+\beta}{2}\cos\frac{\alpha-\beta}{2}$$
$$\sin\alpha-\sin\beta=2\cos\frac{\alpha+\beta}{2}\sin\frac{\alpha-\beta}{2}$$
$$\cos\alpha+\cos\beta=2\cos\frac{\alpha+\beta}{2}\cos\frac{\alpha-\beta}{2}$$
$$\cos\alpha-\cos\beta=-2\sin\frac{\alpha+\beta}{2}\sin\frac{\alpha-\beta}{2}$$`
  ),
  card(
    'ss-math-complex-polar',
    '复数的模与辐角',
    r`$$z=a+jb=|z|\mathrm{e}^{j\theta},\qquad |z|=\sqrt{a^2+b^2}$$
辐角按象限确定：
$$\theta=\arg z=
\begin{cases}
\arctan\dfrac{b}{a}, & a>0,\\[6pt]
\arctan\dfrac{b}{a}+\pi, & a<0,\ b>0,\\[6pt]
\arctan\dfrac{b}{a}-\pi, & a<0,\ b<0.
\end{cases}$$
- 第一、四象限：$\theta=\arctan(b/a)$。
- 第二象限：$+\pi$；第三象限：$-\pi$。
- 共轭复数：$z^*=a-jb$，且 $zz^*=|z|^2$。`
  ),
  card(
    'ss-math-complex-ops',
    '复数的四则运算与共轭',
    r`$$z_1+z_2=(a_1+a_2)+j(b_1+b_2)$$
$$z_1z_2=(a_1a_2-b_1b_2)+j(a_1b_2+a_2b_1)$$
极坐标下：
$$z_1z_2=|z_1||z_2|\mathrm{e}^{j(\theta_1+\theta_2)},\qquad
\frac{z_1}{z_2}=\frac{|z_1|}{|z_2|}\mathrm{e}^{j(\theta_1-\theta_2)}$$
- 共轭运算：$(z_1+z_2)^*=z_1^*+z_2^*$，$(z_1z_2)^*=z_1^*z_2^*$。
- $c$ 为任意实数时，$(cz)^*=cz^*$；$(e^z)^*=e^{z^*}$。
- 实部与虚部：$\operatorname{Re}[z]=a$，$\operatorname{Im}[z]=b$。`
  ),
  card(
    'ss-math-complex-fraction',
    '分式复数的模与相位',
    r`对于
$$\frac{a+jb}{c+jd},$$
模为
$$\frac{\sqrt{a^2+b^2}}{\sqrt{c^2+d^2}}.$$
当 $ac+bd>0$ 时，相位为
$$\arctan\frac{bc-ad}{ac+bd}.$$
当 $a>0$ 且 $c>0$ 时，也可写成
$$\arctan\frac{b}{a}-\arctan\frac{d}{c}.$$`
  ),
  card(
    'ss-math-geometric-series',
    '等比数列与等比级数求和',
    r`有限项（首项 $a_1$，公比 $r$，前 $n$ 项）：
$$S_n=
\begin{cases}
\dfrac{a_1(1-r^n)}{1-r}, & r\ne1,\\[6pt]
na_1, & r=1.
\end{cases}$$
无限项：当 $|r|<1$ 时，
$$S=\frac{a_1}{1-r}.$$
> 注意：从 $0$ 到 $n$ 求和共有 $n+1$ 项。`
  ),
  card(
    'ss-math-euler',
    '欧拉公式与三角—指数互化',
    r`$$\mathrm{e}^{j\theta}=\cos\theta+j\sin\theta$$
$$\cos\theta=\frac{\mathrm{e}^{j\theta}+\mathrm{e}^{-j\theta}}{2},\qquad
\sin\theta=\frac{\mathrm{e}^{j\theta}-\mathrm{e}^{-j\theta}}{2j}$$
- 由此可把正余弦写成复指数，便于频域运算。`
  ),
];

// --- 02 能量与功率 ---------------------------------------------------------

const energyCards: ReciteCardContent[] = [
  card(
    'ss-energy-continuous',
    '连续信号的能量',
    r`$$E=\int_{-\infty}^{\infty}|f(t)|^2\,\mathrm{d}t
=\lim_{T\to\infty}\int_{-T}^{T}|f(t)|^2\,\mathrm{d}t$$
- 能量信号满足 $0<E<\infty$。
- 实信号可直接写成 $f^2(t)$。`
  ),
  card(
    'ss-power-continuous',
    '连续信号的平均功率',
    r`$$P=\lim_{T\to\infty}\frac1T\int_{-T/2}^{T/2}|f(t)|^2\,\mathrm{d}t$$
- 功率信号满足 $0<P<\infty$。
> 周期信号通常在一个周期内取平均：$P=\dfrac{1}{T_0}\displaystyle\int_{T_0}|f(t)|^2\,\mathrm{d}t$。`
  ),
  card(
    'ss-energy-discrete',
    '离散信号的能量与平均功率',
    r`能量：
$$E=\lim_{N\to\infty}\sum_{n=-N}^{N}|f(n)|^2$$
平均功率：
$$P=\lim_{N\to\infty}\frac{1}{2N+1}\sum_{n=-N}^{N}|f(n)|^2$$
- 实序列：$|f(n)|^2=f^2(n)$。`
  ),
];

// --- 03 冲激信号 -----------------------------------------------------------

const impulseCards: ReciteCardContent[] = [
  card(
    'ss-impulse-product-sampling',
    '冲激函数的乘积与抽样性质',
    r`乘积性质：
$$f(t)\delta(t-t_0)=f(t_0)\delta(t-t_0)$$
抽样（积分）性质：
$$\int_{-\infty}^{\infty}f(t)\delta(t-t_0)\,\mathrm{d}t=f(t_0)$$
> 乘积性质把函数在 $t_0$ 处的值“搬”到冲激上；积分性质再把该值取出来。`
  ),
  card(
    'ss-impulse-step',
    '冲激函数与阶跃函数的关系',
    r`$$\int_{-\infty}^{t}\delta(\tau)\,\mathrm{d}\tau=u(t)$$
$$\int_{0}^{\infty}\delta(t-\tau)\,\mathrm{d}\tau=u(t)$$
等价地：
$$\frac{\mathrm{d}u(t)}{\mathrm{d}t}=\delta(t).$$`
  ),
  card(
    'ss-impulse-symmetry',
    '冲激函数的对称性',
    r`冲激是偶函数：
$$\delta(t)=\delta(-t)$$
复合时对函数取反不改变冲激：
$$\delta[f(t)]=\delta[-f(t)]$$`
  ),
  card(
    'ss-impulse-scaling',
    '冲激函数的尺度变换',
    r`$$\delta(at)=\frac{1}{|a|}\delta(t)\quad(a\ne0)$$
$$\delta(at+b)=\frac{1}{|a|}\delta\left(t+\frac{b}{a}\right)\quad(a\ne0)$$
> 系数取 $|a|$，不要漏掉绝对值。`
  ),
  card(
    'ss-impulse-composite',
    '复合函数的冲激展开',
    r`设 $f(t)=0$ 的根为 $t_i$，且每个根都是单根，则
$$\delta[f(t)]=\sum_i\frac{1}{|f'(t_i)|}\delta(t-t_i).$$
> 先求 $f(t)=0$ 的全部实根，再逐根计算 $|f'(t_i)|$ 的倒数作为权重。`
  ),
  card(
    'ss-doublet-product',
    '冲激偶的乘积性质',
    r`$$f(t)\delta'(t)=f(0)\delta'(t)-f'(0)\delta(t)$$
$$f(t)\delta'(t-t_0)=f(t_0)\delta'(t-t_0)-f'(t_0)\delta(t-t_0)$$
> 冲激偶与函数相乘，会同时产生冲激偶项和冲激项。`
  ),
  card(
    'ss-doublet-integral',
    '冲激偶的积分性质',
    r`$$\int_{-\infty}^{\infty}f(t)\delta'(t)\,\mathrm{d}t=-f'(0)$$
$$\int_{-\infty}^{\infty}f(t)\delta'(t-t_0)\,\mathrm{d}t=-f'(t_0)$$
一般地：
$$\int_{-\infty}^{\infty}f(t)\delta^{(n)}(t)\,\mathrm{d}t=(-1)^n f^{(n)}(0).$$`
  ),
  card(
    'ss-doublet-symmetry',
    '冲激偶的对称性与净面积',
    r`$$\delta'(t)=-\delta'(-t)$$
$$\int_{-\infty}^{\infty}\delta'(t)\,\mathrm{d}t=0$$
> 冲激偶是奇函数，正负面积相互抵消。`
  ),
  card(
    'ss-doublet-scaling',
    '冲激偶的尺度变换',
    r`一般地：
$$\delta^{(n)}(at)=\frac{1}{|a|a^n}\delta^{(n)}(t)\quad(a\ne0)$$
例如：
$$\delta'(at)=\frac{1}{|a|a}\delta'(t).$$`
  ),
  card(
    'ss-discrete-impulse-properties',
    '离散单位冲激序列的性质',
    r`乘积性质：
$$f(n)\delta(n-n_0)=f(n_0)\delta(n-n_0)$$
求和性质：
$$\sum_{n=-\infty}^{\infty}f(n)\delta(n-n_0)=f(n_0)$$`
  ),
  card(
    'ss-discrete-impulse-scaling',
    '离散冲激的尺度变换',
    r`$$\delta(an)=\delta(n)\quad(a\ne0)$$
$$\delta[a(n-m)]=\delta(n-m)\quad(a\ne0)$$
> 离散冲激没有连续冲激的 $1/|a|$ 系数。`
  ),
  card(
    'ss-discrete-impulse-composite',
    '离散复合函数的冲激展开',
    r`若整数根为 $k_1,k_2,\dots$，则
$$\delta[f(n)]=\sum_{k:f(k)=0}\delta(n-k).$$
> 离散冲激只需把各个整数零点对应的冲激相加，不加权。`
  ),
  card(
    'ss-discrete-step',
    '离散冲激与单位阶跃序列',
    r`$$u(n)=\sum_{m=-\infty}^{n}\delta(m)=\sum_{k=0}^{\infty}\delta(n-k)$$
一阶差分：
$$u(n)-u(n-1)=\delta(n)$$`
  ),
];

// --- 04 卷积 ---------------------------------------------------------------

const convolutionCards: ReciteCardContent[] = [
  card(
    'ss-convolution-definition',
    '卷积的定义',
    r`连续卷积：
$$f_1(t)*f_2(t)=\int_{-\infty}^{\infty}f_1(\tau)f_2(t-\tau)\,\mathrm{d}\tau$$
离散卷积：
$$f_1(n)*f_2(n)=\sum_{m=-\infty}^{\infty}f_1(m)f_2(n-m)$$`
  ),
  card(
    'ss-convolution-algebra',
    '卷积的交换、结合与分配律',
    r`交换律：
$$f_1*f_2=f_2*f_1$$
结合律：
$$(f_1*f_2)*f_3=f_1*(f_2*f_3)$$
分配律：
$$f_1*(f_2+f_3)=f_1*f_2+f_1*f_3$$
> 连续与离散卷积都满足这三条代数性质。`
  ),
  card(
    'ss-convolution-shift',
    '卷积的时移特性',
    r`若 $f_1(t)*f_2(t)=f(t)$，则
$$f_1(t-t_1)*f_2(t-t_2)=f(t-t_1-t_2).$$
离散同理：
$$f_1(n-n_1)*f_2(n-n_2)=f(n-n_1-n_2).$$`
  ),
  card(
    'ss-convolution-calculus',
    '卷积的微积分特性',
    r`$$\frac{\mathrm{d}}{\mathrm{d}t}(f_1*f_2)=f_1'*f_2=f_1*f_2'$$
$$f_1*\int_{-\infty}^{t}f_2(\tau)\,\mathrm{d}\tau
=\int_{-\infty}^{t}(f_1*f_2)(\tau)\,\mathrm{d}\tau$$
$$f_1'*\int_{-\infty}^{t}f_2(\tau)\,\mathrm{d}\tau=f_1*f_2$$
一般地：
$$f_1^{(k)}*f_2^{(-r)}=f^{(k-r)},$$
其中 $f_2^{(-r)}$ 表示对 $f_2$ 做 $r$ 次变上限积分。`
  ),
  card(
    'ss-convolution-scaling',
    '卷积的尺度变换',
    r`$$f_1(at)*f_2(at)=\frac{1}{|a|}f(at)\quad(a\ne0),$$
其中 $f(t)=f_1(t)*f_2(t)$。`
  ),
  card(
    'ss-convolution-singular',
    '与冲激、冲激偶、阶跃函数的卷积',
    r`$$f(t)*\delta(t)=f(t)$$
$$f(t)*\delta(t-t_0)=f(t-t_0)$$
$$f(t)*\delta'(t)=f'(t)$$
$$f(t)*\delta^{(k)}(t)=f^{(k)}(t)$$
$$f(t)*u(t)=\int_{-\infty}^{t}f(\lambda)\,\mathrm{d}\lambda$$
$$f(t)*tu(t)=\int_{-\infty}^{t}\left(\int_{-\infty}^{\eta}f(\lambda)\,\mathrm{d}\lambda\right)\mathrm{d}\eta$$`
  ),
  card(
    'ss-convolution-sequence',
    '序列与冲激、阶跃序列的卷积',
    r`$$f(n)*\delta(n)=f(n)$$
$$f(n)*\delta(n-n_0)=f(n-n_0)$$
$$f(n)*u(n)=\sum_{m=-\infty}^{n}f(m)$$`
  ),
  card(
    'ss-convolution-constant',
    '信号与常数的卷积',
    r`连续：
$$f(t)*A=A\int_{-\infty}^{\infty}f(t)\,\mathrm{d}t$$
离散：
$$f(n)*C=C\sum_{m=-\infty}^{\infty}f(m)$$
> 与常数卷积得到的是常数，大小等于信号的净面积（或序列总和）乘该常数。`
  ),
  card(
    'ss-convolution-continuous-pairs',
    '常用连续卷积结果',
    r`$$u(t)*u(t)=tu(t)$$
$$\mathrm{e}^{at}u(t)*u(t)=\frac1a\left(\mathrm{e}^{at}-1\right)u(t)$$
$$\mathrm{e}^{at}u(t)*\mathrm{e}^{at}u(t)=t\mathrm{e}^{at}u(t)$$
$$\mathrm{e}^{a_1t}u(t)*\mathrm{e}^{a_2t}u(t)
=\frac{1}{a_1-a_2}\left(\mathrm{e}^{a_1t}-\mathrm{e}^{a_2t}\right)u(t)
\quad(a_1\ne a_2)$$`
  ),
  card(
    'ss-convolution-discrete-pairs',
    '常用离散卷积结果',
    r`$$u(n)*u(n)=(n+1)u(n)$$
$$a^nu(n)*a^nu(n)=(n+1)a^nu(n)$$
$$a^nu(n)*u(n)=\frac{1-a^{n+1}}{1-a}u(n)\quad(a\ne1)$$
$$a_1^nu(n)*a_2^nu(n)
=\frac{a_2^{n+1}-a_1^{n+1}}{a_2-a_1}u(n)\quad(a_1\ne a_2)$$`
  ),
  card(
    'ss-convolution-rectangles',
    '两矩形脉冲的卷积',
    r`- 两个宽度相同的矩形脉冲卷积，得到三角形脉冲。
- 两个宽度不同的矩形脉冲卷积，得到梯形脉冲。
- 若两矩形支撑区间分别为 $[a,b]$、$[c,d]$，则卷积的支撑区间为 $[a+c,b+d]$。
> 等腰梯形或等腰三角形可以分解为两个矩形分别与另一个矩形卷积，再叠加；分解方式不唯一。`
  ),
  card(
    'ss-convolution-finite',
    '有限长序列的卷积',
    r`有限长序列可用“对位相乘求和法”：
- 把两个序列按位排列，逐位相乘。
- 将同一 $n$ 对应的乘积相加。
- 若两序列长度分别为 $N_1$、$N_2$，卷积长度为 $N_1+N_2-1$。`
  ),
];

// --- 05 时域分析 -----------------------------------------------------------

const timeDomainCards: ReciteCardContent[] = [
  card(
    'ss-time-homogeneous-simple',
    '微分方程齐次解：互异实根',
    r`齐次方程：
$$\sum_{k=0}^{n}a_k y^{(k)}(t)=0.$$
特征方程：
$$\sum_{k=0}^{n}a_k\lambda^k=0.$$
若特征根 $\lambda_1,\dots,\lambda_n$ 为互不相同的实根，则
$$y_h(t)=C_1\mathrm{e}^{\lambda_1t}+\cdots+C_n\mathrm{e}^{\lambda_nt}.$$
> 常数 $C_i$ 由全解代入初始条件确定。`
  ),
  card(
    'ss-time-homogeneous-repeated',
    '微分方程齐次解：重实根',
    r`若 $\lambda$ 是特征方程的 $k$ 重实根，则齐次解中对应项为
$$\left(C_1+C_2t+\cdots+C_kt^{k-1}\right)\mathrm{e}^{\lambda t}.$$
> 一重根退化为 $C_1\mathrm{e}^{\lambda t}$。`
  ),
  card(
    'ss-time-homogeneous-complex',
    '微分方程齐次解：共轭复根',
    r`若 $\alpha\pm j\beta$ 是 $k$ 重共轭复根，则对应项为
$$\mathrm{e}^{\alpha t}\left[
\left(C_1+C_2t+\cdots+C_kt^{k-1}\right)\cos\beta t
+\left(D_1+D_2t+\cdots+D_kt^{k-1}\right)\sin\beta t
\right].$$
> 复根成对出现时，用实函数形式写出，便于代入实初始条件。`
  ),
  card(
    'ss-time-particular',
    '微分方程的特解形式',
    r`特解的函数形式由激励决定：
- 常数 $C$ → 常数 $A$。
- $t^m$ → $A_mt^m+\cdots+A_1t+A_0$。
- $\mathrm{e}^{at}$ → $A\mathrm{e}^{at}$。
- $\cos(\omega_0t)$ 或 $\sin(\omega_0t)$ → $A\cos(\omega_0t)+B\sin(\omega_0t)$。
- $t^m\mathrm{e}^{at}\cos(\omega_0t)$ 或 $t^m\mathrm{e}^{at}\sin(\omega_0t)$ → 相应多项式乘 $\mathrm{e}^{at}\cos(\omega_0t)$、$\mathrm{e}^{at}\sin(\omega_0t)$ 的组合。
> 若特解与齐次解重复，需乘 $t$；二重根乘 $t^2$，依此类推。`
  ),
  card(
    'ss-time-impulse-matching',
    '冲激函数匹配法',
    r`若激励不含冲激及其各阶导数，则输出及其直到 $n-1$ 阶导数连续：
$$y^{(i)}(0_+)=y^{(i)}(0_-),\quad i=0,1,\dots,n-1.$$
若激励含冲激，设最高阶导数中含有冲激及其导数项，例如
$$y^{(n)}(t)=a\delta'(t)+b\delta(t)+c\Delta u(t)+\cdots$$
把假设代入原方程，比较等式两端 $\delta(t)$、$\delta'(t)$ 等各项系数，确定 $a,b,c$，从而求出 $0_+$ 初始值。
> 若求解过程中出现冲激项，最终输出还要补回相应的冲激分量。`
  ),
  card(
    'ss-time-difference-real',
    '差分方程齐次解：实根与重根',
    r`特征方程：
$$\sum_{k=0}^{N}a_k\lambda^{N-k}=0.$$
互异实根：
$$y_h(n)=C_1\lambda_1^n+\cdots+C_N\lambda_N^n.$$
$k$ 重实根 $\lambda$：
$$\left(C_1+C_2n+\cdots+C_kn^{k-1}\right)\lambda^n.$$`
  ),
  card(
    'ss-time-difference-complex',
    '差分方程齐次解：共轭复根',
    r`若 $\alpha\pm j\beta=\rho\mathrm{e}^{\pm j\theta}$ 是 $k$ 重共轭复根，则对应项为
$$\rho^n\left[
\left(C_1+C_2n+\cdots+C_kn^{k-1}\right)\cos n\theta
+\left(D_1+D_2n+\cdots+D_kn^{k-1}\right)\sin n\theta
\right].$$
> 离散复根的模 $\rho$ 决定衰减或增长，幅角 $\theta$ 决定振荡频率。`
  ),
  card(
    'ss-time-difference-particular',
    '差分方程的特解形式',
    r`特解形式由激励决定：
- 常数 $C$ → 常数 $A$。
- $n^m$ → $A_mn^m+\cdots+A_1n+A_0$。
- $a^n$ → $Aa^n$。
- $\cos(\omega_0n)$ 或 $\sin(\omega_0n)$ → $A\cos(\omega_0n)+B\sin(\omega_0n)$。
- $n^ma^n\cos(\omega_0n)$ 或 $n^ma^n\sin(\omega_0n)$ → 多项式乘 $a^n\cos(\omega_0n)$、$a^n\sin(\omega_0n)$ 的组合。
> 与齐次解重复时乘 $n$；二重根乘 $n^2$，依此类推。`
  ),
  card(
    'ss-time-full-response',
    '全响应、零输入与零状态响应',
    r`全响应可分解为
$$y(t)=y_{zi}(t)+y_{zs}(t),$$
也可分解为
$$y(t)=y_{\text{free}}(t)+y_{\text{forced}}(t).$$
- 零输入响应 $y_{zi}$：仅由初始状态产生，激励为零。
- 零状态响应 $y_{zs}$：仅由激励产生，初始状态为零。
- 自由响应对应齐次解，由系统极点决定。
- 强迫响应对应特解，由激励形式决定。
- 零状态响应等于激励与冲激响应的卷积：
$$y_{zs}(t)=f(t)*h(t),\qquad y_{zs}(n)=f(n)*h(n).$$`
  ),
  card(
    'ss-time-steady-transient',
    '稳态响应、暂态响应与稳定性',
    r`- 稳态响应：$t\to\infty$ 时仍保留的分量。
- 暂态响应：$t\to\infty$ 时衰减到 $0$ 的分量。
- 系统极点全在左半平面：暂态项衰减，系统稳定。
- 极点位于虚轴或右半平面：产生不衰减或发散项，系统不稳定或临界稳定。
> 自由响应是否衰减，由系统极点位置决定；强迫响应的形式由激励决定。若激励的极点与系统的零点相消，对应的强迫响应分量可能消失；零极点相消也会改变自由响应的组成。`
  ),
  card(
    'ss-time-step-impulse-continuous',
    '连续冲激响应与阶跃响应的关系',
    r`$$g(t)=\int_{-\infty}^{t}h(\tau)\,\mathrm{d}\tau$$
$$h(t)=\frac{\mathrm{d}g(t)}{\mathrm{d}t}$$
在 $s$ 域：
$$G(s)=\frac{H(s)}{s},\qquad H(s)=sG(s).$$`
  ),
  card(
    'ss-time-step-impulse-discrete',
    '离散冲激响应与阶跃响应的关系',
    r`$$g(n)=\sum_{m=-\infty}^{n}h(m)$$
$$h(n)=g(n)-g(n-1)$$
在 $z$ 域：
$$H(z)=G(z)(1-z^{-1}),\qquad G(z)=H(z)\frac{z}{z-1}.$$`
  ),
];

// --- 06 傅里叶级数 ---------------------------------------------------------

const fourierSeriesCards: ReciteCardContent[] = [
  card(
    'ss-fs-trig-definition',
    '三角形式傅里叶级数',
    r`设 $f(t)$ 的周期为 $T_1$，基波角频率为
$$\omega_1=\frac{2\pi}{T_1}.$$
三角形式展开：
$$f(t)=a_0+\sum_{n=1}^{\infty}\left[a_n\cos(n\omega_1t)+b_n\sin(n\omega_1t)\right].$$`
  ),
  card(
    'ss-fs-trig-coefficients',
    '三角形式傅里叶系数',
    r`$$a_0=\frac{1}{T_1}\int_{t_0}^{t_0+T_1}f(t)\,\mathrm{d}t$$
$$a_n=\frac{2}{T_1}\int_{t_0}^{t_0+T_1}f(t)\cos(n\omega_1t)\,\mathrm{d}t$$
$$b_n=\frac{2}{T_1}\int_{t_0}^{t_0+T_1}f(t)\sin(n\omega_1t)\,\mathrm{d}t$$
> $a_0$ 就是信号的直流分量。`
  ),
  card(
    'ss-fs-amplitude-phase',
    '傅里叶级数的振幅—相位形式',
    r`$$f(t)=c_0+\sum_{n=1}^{\infty}c_n\cos(n\omega_1t+\varphi_n)$$
其中
$$c_0=a_0,\qquad c_n=\sqrt{a_n^2+b_n^2},\qquad
\varphi_n=-\arctan\frac{b_n}{a_n}\quad(a_n>0).$$
- $c_1\cos(\omega_1t+\varphi_1)$ 是基波。
- $c_n\cos(n\omega_1t+\varphi_n)$（$n\ge2$）是 $n$ 次谐波。`
  ),
  card(
    'ss-fs-exponential',
    '指数形式傅里叶级数',
    r`$$f(t)=\sum_{n=-\infty}^{\infty}F_n\mathrm{e}^{jn\omega_1t}$$
$$F_n=\frac{1}{T_1}\int_{-T_1/2}^{T_1/2}f(t)\mathrm{e}^{-jn\omega_1t}\,\mathrm{d}t$$`
  ),
  card(
    'ss-fs-coefficient-relation',
    '三角系数与指数系数的关系',
    r`$$F_0=a_0=c_0$$
$$F_n=\frac{a_n-jb_n}{2},\qquad F_{-n}=\frac{a_n+jb_n}{2}$$
$$|F_n|=|F_{-n}|=\frac12\sqrt{a_n^2+b_n^2}=\frac12c_n$$
$$F_n=\frac12c_n\mathrm{e}^{j\varphi_n}$$
> 对实信号，$|F_n|$ 关于 $n$ 是偶函数，相位关于 $n$ 是奇函数。`
  ),
  card(
    'ss-fs-symmetry',
    '信号对称性与傅里叶系数的关系',
    r`- 偶函数：只含直流分量和余弦分量（$b_n=0$）。
- 奇函数：只含正弦分量（$a_0=a_n=0$）。
- 奇谐函数 $f(t)=-f\left(t\pm\dfrac{T_1}{2}\right)$：只含奇次谐波，偶次谐波为 $0$。
- 偶谐函数 $f(t)=f\left(t\pm\dfrac{T_1}{2}\right)$：只含偶次谐波，奇次谐波为 $0$。
> 若信号含直流分量，应先分解为“直流 + 无直流信号”再判断谐波成分。`
  ),
  card(
    'ss-fs-parseval',
    '周期信号的帕塞瓦尔定理',
    r`$$\frac{1}{T_1}\int_{t_0}^{t_0+T_1}|f(t)|^2\,\mathrm{d}t
=\sum_{n=-\infty}^{\infty}|F_n|^2
=a_0^2+\frac12\sum_{n=1}^{\infty}(a_n^2+b_n^2)
=c_0^2+\frac12\sum_{n=1}^{\infty}c_n^2.$$
> 周期信号的平均功率等于各谐波分量平均功率之和。`
  ),
  card(
    'ss-fs-single-pulse',
    '周期信号系数与单脉冲频谱的关系',
    r`从周期信号 $f_{T_1}(t)$ 中截取一个周期，得到单脉冲 $f_0(t)$，其傅里叶变换为 $F_0(\omega)$，则周期信号的指数傅里叶系数为
$$F_n=\left.\frac{1}{T_1}F_0(\omega)\right|_{\omega=n\omega_1}.$$`
  ),
];

// --- 07 傅里叶变换 ---------------------------------------------------------

const fourierTransformCards: ReciteCardContent[] = [
  card(
    'ss-ft-definition',
    '傅里叶变换的定义',
    r`正变换：
$$F(\omega)=\int_{-\infty}^{\infty}f(t)\mathrm{e}^{-j\omega t}\,\mathrm{d}t$$
反变换：
$$f(t)=\frac{1}{2\pi}\int_{-\infty}^{\infty}F(\omega)\mathrm{e}^{j\omega t}\,\mathrm{d}\omega$$`
  ),
  card(
    'ss-ft-zero-area',
    '频谱零点与信号面积的关系',
    r`$$F(0)=\int_{-\infty}^{\infty}f(t)\,\mathrm{d}t$$
$$f(0)=\frac{1}{2\pi}\int_{-\infty}^{\infty}F(\omega)\,\mathrm{d}\omega$$
- $f(t)$ 的净面积等于 $F(0)$。
- $F(\omega)$ 的净面积等于 $2\pi f(0)$。`
  ),
  card(
    'ss-ft-pairs-delta-step',
    '常用变换对：冲激、阶跃与常数',
    r`$$\delta(t)\leftrightarrow 1,\qquad \delta'(t)\leftrightarrow j\omega$$
$$u(t)\leftrightarrow \pi\delta(\omega)+\frac{1}{j\omega}$$
$$C\leftrightarrow 2\pi C\delta(\omega)$$
$$\operatorname{sgn}(t)\leftrightarrow \frac{2}{j\omega}$$`
  ),
  card(
    'ss-ft-pairs-exponential',
    '常用变换对：指数信号',
    r`单边指数：
$$\mathrm{e}^{-at}u(t)\leftrightarrow \frac{1}{a+j\omega}\quad(a>0)$$
双边指数：
$$\mathrm{e}^{-a|t|}\leftrightarrow \frac{2a}{a^2+\omega^2}\quad(a>0)$$`
  ),
  card(
    'ss-ft-pairs-sinusoid',
    '常用变换对：正弦与复指数',
    r`$$\mathrm{e}^{j\omega_0t}\leftrightarrow 2\pi\delta(\omega-\omega_0)$$
$$\cos(\omega_0t)\leftrightarrow \pi\left[\delta(\omega+\omega_0)+\delta(\omega-\omega_0)\right]$$
$$\sin(\omega_0t)\leftrightarrow j\pi\left[\delta(\omega+\omega_0)-\delta(\omega-\omega_0)\right]$$`
  ),
  card(
    'ss-ft-pairs-gate-triangle',
    '常用变换对：门函数与三角形脉冲',
    r`门函数 $g_\tau(t)$（宽 $\tau$、高 $1$、关于原点对称）：
$$g_\tau(t)\leftrightarrow \tau\operatorname{Sa}\left(\frac{\omega\tau}{2}\right)$$
底宽 $\tau$、高 $E$ 的三角形脉冲：
$$\leftrightarrow \frac{E\tau}{2}\operatorname{Sa}^2\left(\frac{\omega\tau}{4}\right)$$`
  ),
  card(
    'ss-ft-pairs-sa',
    '常用变换对：采样函数',
    r`$$\operatorname{Sa}(at)\leftrightarrow \frac{\pi}{a}g_{2a}(\omega)\quad(a>0)$$
$$\operatorname{Sa}^2(at)\leftrightarrow
\begin{cases}
\dfrac{\pi}{a}\left(1-\dfrac{|\omega|}{2a}\right), & |\omega|<2a,\\[6pt]
0, & |\omega|\ge2a.
\end{cases}$$`
  ),
  card(
    'ss-ft-pairs-power',
    '常用变换对：幂函数与相移正弦',
    r`$$t\leftrightarrow j2\pi\delta'(\omega)$$
$$tu(t)\leftrightarrow j\pi\delta'(\omega)-\frac{1}{\omega^2}$$
$$\frac1t\leftrightarrow -j\pi\operatorname{sgn}(\omega)$$
$$\cos(\omega_0t+\varphi)\leftrightarrow
\pi\left[\delta(\omega+\omega_0)\mathrm{e}^{-j\varphi}
+\delta(\omega-\omega_0)\mathrm{e}^{j\varphi}\right]$$
$$\sin(\omega_0t+\varphi)\leftrightarrow
j\pi\left[\delta(\omega+\omega_0)\mathrm{e}^{-j\varphi}
-\delta(\omega-\omega_0)\mathrm{e}^{j\varphi}\right]$$`
  ),
  card(
    'ss-ft-pairs-impulse-train',
    '常用变换对：冲激序列',
    r`$$\delta_{T_s}(t)=\sum_{n=-\infty}^{\infty}\delta(t-nT_s)
\leftrightarrow \omega_s\sum_{n=-\infty}^{\infty}\delta(\omega-n\omega_s),
\qquad \omega_s=\frac{2\pi}{T_s}$$
$$\sum_{n=-\infty}^{\infty}(-1)^n\delta(t-nT_s)
\leftrightarrow \omega_s\sum_{n=-\infty}^{\infty}
\delta\left(\omega-n\omega_s-\frac{\omega_s}{2}\right)$$`
  ),
  card(
    'ss-ft-pairs-gaussian',
    '常用变换对：高斯脉冲',
    r`$$\mathrm{e}^{-(t/\tau)^2}\leftrightarrow \sqrt{\pi}\tau\,\mathrm{e}^{-(\omega\tau/2)^2}$$
> 高斯脉冲的傅里叶变换仍是高斯脉冲。`
  ),
  card(
    'ss-ft-linearity-symmetry',
    '傅里叶变换的线性与对称性',
    r`线性：
$$a_1f_1(t)+a_2f_2(t)\leftrightarrow a_1F_1(\omega)+a_2F_2(\omega)$$
对称性：
$$F(t)\leftrightarrow 2\pi f(-\omega)$$`
  ),
  card(
    'ss-ft-shift',
    '傅里叶变换的时移与频移',
    r`时移：
$$f(t-t_0)\leftrightarrow F(\omega)\mathrm{e}^{-j\omega t_0}$$
频移：
$$f(t)\mathrm{e}^{j\omega_0t}\leftrightarrow F(\omega-\omega_0)$$`
  ),
  card(
    'ss-ft-scaling',
    '傅里叶变换的尺度变换',
    r`$$f(at)\leftrightarrow \frac{1}{|a|}F\left(\frac{\omega}{a}\right)\quad(a\ne0)$$
> 时域压缩对应频域展宽，幅度按 $1/|a|$ 缩放。`
  ),
  card(
    'ss-ft-convolution',
    '傅里叶变换的卷积定理',
    r`时域卷积：
$$f_1(t)*f_2(t)\leftrightarrow F_1(\omega)F_2(\omega)$$
频域卷积：
$$f_1(t)f_2(t)\leftrightarrow \frac{1}{2\pi}F_1(\omega)*F_2(\omega)$$`
  ),
  card(
    'ss-ft-differentiation-integration',
    '傅里叶变换的时域微积分',
    r`时域微分：
$$\frac{\mathrm{d}f(t)}{\mathrm{d}t}\leftrightarrow j\omega F(\omega)$$
时域积分：
$$\int_{-\infty}^{t}f(\tau)\,\mathrm{d}\tau
\leftrightarrow \frac{F(\omega)}{j\omega}+\pi F(0)\delta(\omega)$$`
  ),
  card(
    'ss-ft-frequency-calculus',
    '傅里叶变换的频域微积分',
    r`频域微分：
$$(-jt)f(t)\leftrightarrow \frac{\mathrm{d}F(\omega)}{\mathrm{d}\omega}$$
频域积分：
$$-\frac{f(t)}{jt}+\pi f(0)\delta(t)
\leftrightarrow \int_{-\infty}^{\omega}F(\eta)\,\mathrm{d}\eta$$`
  ),
  card(
    'ss-ft-conjugate-parity',
    '傅里叶变换的共轭与奇偶虚实性',
    r`共轭：
$$f^*(t)\leftrightarrow F^*(-\omega)$$
对实信号：
$$F(-\omega)=F^*(\omega)$$
- 实信号：幅度谱为偶函数，相位谱为奇函数。
- 实偶信号 ↔ 实偶频谱；实奇信号 ↔ 虚奇频谱。
- 纯虚信号：频谱实部为奇函数、虚部为偶函数；幅度谱为偶函数，相位谱非奇非偶。
- 虚偶信号 ↔ 虚偶频谱；虚奇信号 ↔ 实奇频谱。
- $f_e(t)\leftrightarrow \operatorname{Re}[F(\omega)]$，$f_o(t)\leftrightarrow j\operatorname{Im}[F(\omega)]$。`
  ),
  card(
    'ss-ft-parseval',
    '能量信号的帕塞瓦尔定理',
    r`$$\int_{-\infty}^{\infty}|f(t)|^2\,\mathrm{d}t
=\frac{1}{2\pi}\int_{-\infty}^{\infty}|F(\omega)|^2\,\mathrm{d}\omega$$
> 时域总能量等于频域总能量（差一个 $1/(2\pi)$ 因子）。`
  ),
  card(
    'ss-ft-periodic-signal',
    '周期信号的傅里叶变换',
    r`设周期信号 $f_{T_1}(t)$ 的指数傅里叶系数为 $F_n$，则
$$\mathcal{F}[f_{T_1}(t)]
=2\pi\sum_{n=-\infty}^{\infty}F_n\delta(\omega-n\omega_1)
=\omega_1\sum_{n=-\infty}^{\infty}F_0(n\omega_1)\delta(\omega-n\omega_1),$$
其中 $F_0(\omega)$ 是截取一个周期所得单脉冲的傅里叶变换。`
  ),
];

// --- 08 通信与抽样 ---------------------------------------------------------

const communicationCards: ReciteCardContent[] = [
  card(
    'ss-comm-distortionless-time',
    '无失真传输的时域条件',
    r`输出应为输入的延迟复制：
$$y(t)=Kf(t-t_0)$$
冲激响应：
$$h(t)=K\delta(t-t_0)\quad(t_0>0)$$`
  ),
  card(
    'ss-comm-distortionless-frequency',
    '无失真传输的频域条件',
    r`$$H(\omega)=K\mathrm{e}^{-j\omega t_0}$$
即
$$|H(\omega)|=K,\qquad \varphi(\omega)=-\omega t_0.$$
- 幅频特性为常数。
- 相频特性为过原点的直线（线性相位）。`
  ),
  card(
    'ss-comm-hilbert-definition',
    '希尔伯特变换的定义',
    r`$$y(t)=f(t)*\frac{1}{\pi t}$$
频域：
$$Y(\omega)=F(\omega)\left[-j\operatorname{sgn}(\omega)\right]=
\begin{cases}
-jF(\omega), & \omega>0,\\
0, & \omega=0,\\
jF(\omega), & \omega<0.
\end{cases}$$`
  ),
  card(
    'ss-comm-hilbert-properties',
    '希尔伯特变换的二次变换',
    r`设 $\hat f(t)$ 为 $f(t)$ 的希尔伯特变换，则其希尔伯特变换为 $-f(t)$：
$$\mathcal{H}\{\hat f(t)\}=-f(t)$$
即
$$\mathcal{H}\{\mathcal{H}[f(t)]\}=-f(t).$$
> 连续做两次希尔伯特变换，得到原信号的相反数。`
  ),
  card(
    'ss-comm-causal-hilbert',
    '因果信号实部与虚部的希尔伯特关系',
    r`因果函数 $f(t)$ 的傅里叶变换为 $F(\omega)=R(\omega)+jX(\omega)$，则
$$R(\omega)=\frac{1}{\pi}\int_{-\infty}^{\infty}\frac{X(\lambda)}{\omega-\lambda}\,\mathrm{d}\lambda$$
$$X(\omega)=-\frac{1}{\pi}\int_{-\infty}^{\infty}\frac{R(\lambda)}{\omega-\lambda}\,\mathrm{d}\lambda$$
即实部与虚部是一对希尔伯特变换。`
  ),
  card(
    'ss-comm-bandpass-system',
    '带通信号经过带通系统',
    r`若
$$f(t)=f_L(t)\cos(\omega_ct),\qquad h(t)=2h_L(t)\cos(\omega_ct),$$
且
$$y_L(t)=f_L(t)*h_L(t),$$
则
$$y(t)=f(t)*h(t)=y_L(t)\cos(\omega_ct).$$`
  ),
  card(
    'ss-sample-ideal-impulse',
    '理想冲激抽样',
    r`$$f_s(t)=f(t)\sum_{n=-\infty}^{\infty}\delta(t-nT_s)
=\sum_{n=-\infty}^{\infty}f(nT_s)\delta(t-nT_s)$$
$$F_s(\omega)=\frac{1}{T_s}\sum_{n=-\infty}^{\infty}F(\omega-n\omega_s),
\qquad \omega_s=\frac{2\pi}{T_s}$$`
  ),
  card(
    'ss-sample-rectangular',
    '矩形脉冲抽样',
    r`$$F_s(\omega)=\frac{\tau}{T_s}\sum_{n=-\infty}^{\infty}
\operatorname{Sa}\left(\frac{n\omega_s\tau}{2}\right)F(\omega-n\omega_s)$$
> 矩形脉冲抽样相当于用周期矩形脉冲序列与信号相乘，频谱是原频谱被 $\operatorname{Sa}$ 包络加权后的周期延拓。`
  ),
  card(
    'ss-sample-nyquist',
    '奈奎斯特抽样定理',
    r`若信号频谱在 $(-\omega_m,\omega_m)$ 以外为零，则抽样间隔满足
$$T_s<\frac{1}{2f_m}$$
等价于
$$f_s>2f_m.$$
此时可由抽样值唯一恢复原信号。
- $f_s=2f_m$：奈奎斯特频率。
- $T_s=\dfrac{1}{2f_m}$：奈奎斯特间隔。`
  ),
  card(
    'ss-sample-bandpass',
    '带通抽样定理',
    r`带通信号带宽为
$$B=f_H-f_L.$$
- 当 $f_H=nB$（$n$ 为正整数）时，最小抽样率
$$f_s=2B.$$
- 当 $f_H=nB+kB$（$n$ 为不超过 $f_H/B$ 的最大整数，$0<k<1$）时，最小抽样率
$$f_s=2B\left(1+\frac{k}{n}\right)=\frac{2}{n}\left(f_L+B\right).$$`
  ),
];

export const SIGNALS_RECITE_CHAPTERS_PART_ONE: ReciteChapterContent[] = [
  chapter('math', 1, '数学基础', '三角、复数与级数', mathCards),
  chapter('energy', 2, '能量与功率', '信号的基本度量', energyCards),
  chapter('impulse', 3, '冲激信号', '连续与离散冲激的性质', impulseCards),
  chapter('convolution', 4, '卷积', '定义、性质与常用结果', convolutionCards),
];

export const SIGNALS_RECITE_CHAPTERS_PART_TWO: ReciteChapterContent[] = [
  chapter('time-domain', 5, '时域分析', '微/差分方程与响应关系', timeDomainCards),
  chapter('fourier-series', 6, '傅里叶级数', '周期信号的频域展开', fourierSeriesCards),
  chapter('fourier-transform', 7, '傅里叶变换', '定义、常用变换对与性质', fourierTransformCards),
  chapter('communication', 8, '通信与抽样', '无失真传输、希尔伯特与抽样定理', communicationCards),
];

// --- 09 拉普拉斯变换 -------------------------------------------------------

const laplaceCards: ReciteCardContent[] = [
  card(
    'ss-laplace-definition',
    '拉普拉斯变换的定义',
    r`单边拉氏变换：
$$F(s)=\int_{0_-}^{\infty}f(t)\mathrm{e}^{-st}\,\mathrm{d}t$$
双边拉氏变换：
$$F(s)=\int_{-\infty}^{\infty}f(t)\mathrm{e}^{-st}\,\mathrm{d}t$$
> 收敛域通常写成 $\alpha<\operatorname{Re}[s]<\beta$ 的形式；因果信号一般是右半平面。`
  ),
  card(
    'ss-laplace-linearity',
    '拉氏变换的线性',
    r`$$K_1f_1(t)+K_2f_2(t)\leftrightarrow K_1F_1(s)+K_2F_2(s)$$
> 收敛域至少是两者收敛域的交集。`
  ),
  card(
    'ss-laplace-conjugate',
    '拉氏变换的共轭性质',
    r`$$f^*(t)\leftrightarrow F^*(s^*)$$
即共轭信号的拉氏变换等于原变换取共轭并把 $s$ 换成 $s^*$；收敛域也相应取共轭。`
  ),
  card(
    'ss-laplace-time-derivative',
    '拉氏变换的时域微分',
    r`单边：
$$\frac{\mathrm{d}f(t)}{\mathrm{d}t}\leftrightarrow sF(s)-f(0_-)$$
$$\frac{\mathrm{d}^2f(t)}{\mathrm{d}t^2}\leftrightarrow s^2F(s)-sf(0_-)-f'(0_-)$$
双边：
$$\frac{\mathrm{d}f(t)}{\mathrm{d}t}\leftrightarrow sF(s),\qquad
\frac{\mathrm{d}^2f(t)}{\mathrm{d}t^2}\leftrightarrow s^2F(s)$$
> 微分可能改变收敛域；单边变换还要逐项补入 $0_-$ 初始值。`
  ),
  card(
    'ss-laplace-time-integral',
    '拉氏变换的时域积分',
    r`单边：
$$\int_{-\infty}^{t}f(\tau)\,\mathrm{d}\tau
\leftrightarrow \frac{F(s)}{s}+\frac{\int_{-\infty}^{0_-}f(\tau)\,\mathrm{d}\tau}{s}$$
双边：
$$\int_{-\infty}^{t}f(\tau)\,\mathrm{d}\tau\leftrightarrow \frac{F(s)}{s}$$
> 积分可能改变收敛域；若积分从 $0_-$ 开始，单边公式的附加项为零。`
  ),
  card(
    'ss-laplace-time-shift',
    '拉氏变换的时移',
    r`单边（$t_0>0$）：
$$f(t-t_0)u(t-t_0)\leftrightarrow \mathrm{e}^{-st_0}F(s)$$
双边：
$$f(t-t_0)\leftrightarrow \mathrm{e}^{-st_0}F(s)$$
> 单边时移必须保留 $u(t-t_0)$，否则会把区间外信号也算进来。`
  ),
  card(
    'ss-laplace-s-shift',
    '拉氏变换的 s 域平移',
    r`$$f(t)\mathrm{e}^{-s_0t}\leftrightarrow F(s+s_0)$$
> 收敛域整体平移：$\alpha-\operatorname{Re}[s_0]<\sigma<\beta-\operatorname{Re}[s_0]$。`
  ),
  card(
    'ss-laplace-scaling',
    '拉氏变换的尺度变换',
    r`$$f(at)\leftrightarrow \frac{1}{a}F\left(\frac{s}{a}\right)\quad(a>0)$$
> 单边拉氏变换通常只讨论 $a>0$；双边情形要带 $1/|a|$ 并同步改变收敛域。`
  ),
  card(
    'ss-laplace-s-calculus',
    '拉氏变换的 s 域微积分',
    r`s 域微分：
$$(-t)f(t)\leftrightarrow \frac{\mathrm{d}F(s)}{\mathrm{d}s}$$
s 域积分：
$$\frac{f(t)}{t}\leftrightarrow \int_{s}^{\infty}F(\eta)\,\mathrm{d}\eta$$`
  ),
  card(
    'ss-laplace-convolution',
    '拉氏变换的卷积定理',
    r`$$f_1(t)*f_2(t)\leftrightarrow F_1(s)F_2(s)$$
> 收敛域至少是两者收敛域的交集。`
  ),
  card(
    'ss-laplace-initial',
    '拉氏变换的初值定理',
    r`若 $f(t)\leftrightarrow F(s)$，则
$$f(0_+)=\lim_{s\to\infty}sF(s).$$
> 使用前先把 $F(s)$ 化为真分式，否则极限可能不存在。`
  ),
  card(
    'ss-laplace-final',
    '拉氏变换的终值定理',
    r`$$\lim_{t\to\infty}f(t)=\lim_{s\to0}sF(s).$$
> 终值存在时才能使用：极点应位于左半平面，最多允许在原点有一阶极点。`
  ),
  card(
    'ss-laplace-pairs-basic',
    '常用拉氏变换对：冲激、阶跃、指数与幂函数',
    r`$$\delta(t)\leftrightarrow 1,\qquad u(t)\leftrightarrow \frac1s$$
$$\mathrm{e}^{-at}u(t)\leftrightarrow \frac{1}{s+a}$$
$$t^nu(t)\leftrightarrow \frac{n!}{s^{n+1}}$$
$$\delta(t-t_0)\leftrightarrow \mathrm{e}^{-st_0},\qquad
\delta^{(n)}(t)\leftrightarrow s^n$$
- $\delta(t)$、$\delta(t-t_0)$、$\delta^{(n)}(t)$：全 $s$ 平面。
- $u(t)$、$t^nu(t)$：$\operatorname{Re}[s]>0$。
- $\mathrm{e}^{-at}u(t)$：$\operatorname{Re}[s]>-a$。`
  ),
  card(
    'ss-laplace-pairs-trig',
    '常用拉氏变换对：正弦、余弦及其加权',
    r`$$\sin(\omega_0t)u(t)\leftrightarrow \frac{\omega_0}{s^2+\omega_0^2}$$
$$\cos(\omega_0t)u(t)\leftrightarrow \frac{s}{s^2+\omega_0^2}$$
$$t\sin(\omega_0t)u(t)\leftrightarrow
\frac{2\omega_0s}{(s^2+\omega_0^2)^2}$$
$$t\cos(\omega_0t)u(t)\leftrightarrow
\frac{s^2-\omega_0^2}{(s^2+\omega_0^2)^2}$$
> 以上均为因果信号，收敛域为 $\operatorname{Re}[s]>0$。`
  ),
  card(
    'ss-laplace-pairs-train',
    '常用拉氏变换对：周期冲激序列',
    r`$$\sum_{n=0}^{\infty}\delta(t-nT)\leftrightarrow
\frac{1}{1-\mathrm{e}^{-sT}}\quad(\operatorname{Re}[s]>0)$$`
  ),
  card(
    'ss-laplace-ft-relation',
    '单边拉氏变换与傅里叶变换的关系',
    r`对因果信号：
- 有极点位于 $s$ 平面右侧：傅里叶变换不存在。
- 所有极点位于左半平面：
$$F(\omega)=\left.F(s)\right|_{s=j\omega}.$$
- 有极点位于虚轴且均为一阶极点，其余在左半平面：
$$F(\omega)=\left.F(s)\right|_{s=j\omega}
+\sum_{n=1}^{N}K_n\pi\delta(\omega-\omega_n),$$
其中 $\pm j\omega_n$ 为虚轴极点，$K_n$ 为对应部分分式系数。
- 若虚轴上有 $k$ 重极点（$k\ge2$），设对应部分分式系数为 $K_0$：
$$F(\omega)=\left.F(s)\right|_{s=j\omega}
+\frac{K_0\pi j^{k-1}}{(k-1)!}\delta^{(k-1)}(\omega-\omega_0).$$`
  ),
  card(
    'ss-laplace-circuit-models',
    '理想电路元件的 s 域模型',
    r`$$U_R(s)=RI_R(s)$$
$$U_L(s)=sLI_L(s)-Li_L(0_-)$$
$$U_C(s)=\frac{1}{sC}I_C(s)+\frac{u_C(0_-)}{s}$$
> 初值项可等效为附加电压源；列方程时注意元件电压、电流的参考方向。`
  ),
  card(
    'ss-laplace-other-elements',
    '耦合电感、理想变压器与运算放大器的 s 域模型',
    r`耦合电感（同名端在上）：
$$U_1(s)=sL_1I_1(s)+sMI_2(s)-L_1i_1(0_-)-Mi_2(0_-)$$
$$U_2(s)=sMI_1(s)+sL_2I_2(s)-Mi_1(0_-)-L_2i_2(0_-)$$
- 画 s 域模型时，互感 $M$ 用受控源或耦合电感符号表示；串联/并联去耦时注意同名端。
理想变压器（匝比 $n:1$）：
$$\frac{U_1(s)}{U_2(s)}=n,\qquad \frac{I_1(s)}{I_2(s)}=-\frac1n$$
（电流方向按同名端定义时可能相差一个负号。）
简化运算放大器：
$$V_o(s)=A\left[V_+(s)-V_-(s)\right],$$
倒相输入时 $V_o(s)=-AV_i(s)$。
> 题目若给出理想运放，通常再取 $A\to\infty$ 并结合虚短、虚断列方程。`
  ),
];

// --- 10 z 变换 -------------------------------------------------------------

const zTransformCards: ReciteCardContent[] = [
  card(
    'ss-z-definition',
    'z 变换的定义',
    r`单边 z 变换：
$$F(z)=\sum_{n=0}^{\infty}f(n)z^{-n}$$
双边 z 变换：
$$F(z)=\sum_{n=-\infty}^{\infty}f(n)z^{-n}$$
> 若 $n<0$ 时 $f(n)\ne0$，双边收敛域不包含 $\infty$；若 $n>0$ 时 $f(n)\ne0$，不包含 $0$。`
  ),
  card(
    'ss-z-linearity',
    'z 变换的线性',
    r`$$a_1f_1(n)+a_2f_2(n)\leftrightarrow a_1F_1(z)+a_2F_2(z)$$
> 收敛域至少是两者收敛域的交集。`
  ),
  card(
    'ss-z-scaling',
    'z 变换的尺度变换',
    r`$$a^nf(n)\leftrightarrow F\left(\frac{z}{a}\right)$$
> 收敛域变为 $|a|\alpha<|z|<|a|\beta$。`
  ),
  card(
    'ss-z-shift',
    'z 变换的移位特性（双边）',
    r`$$f(n-m)\leftrightarrow z^{-m}F(z)$$
$$f(n+m)\leftrightarrow z^mF(z)$$
> 收敛域不变，但可能去掉 $z=0$ 或 $z=\infty$。`
  ),
  card(
    'ss-z-time-expansion',
    'z 变换的时域扩展',
    r`设 $f_{(k)}(n)$ 表示把序列在时域展宽 $k$ 倍（仅当 $n$ 是 $k$ 的整数倍时取值，否则为零），则
$$f_{(k)}(n)\leftrightarrow F(z^k).$$
> 收敛域变为 $\alpha^{1/k}<|z|<\beta^{1/k}$。`
  ),
  card(
    'ss-z-unilateral-shift',
    '常见的单边 z 变换移位',
    r`$$f(n-1)\leftrightarrow z^{-1}F(z)+f(-1)$$
$$f(n-2)\leftrightarrow z^{-2}F(z)+f(-2)+f(-1)z^{-1}$$
$$f(n+1)\leftrightarrow zF(z)-f(0)z$$
$$f(n+2)\leftrightarrow z^2F(z)-f(0)z^2-f(1)z$$`
  ),
  card(
    'ss-z-derivative',
    'z 域微分（序列乘 n）',
    r`$$nf(n)\leftrightarrow -z\frac{\mathrm{d}F(z)}{\mathrm{d}z}$$
> 收敛域不变。`
  ),
  card(
    'ss-z-convolution',
    'z 变换的卷积定理',
    r`$$f_1(n)*f_2(n)\leftrightarrow F_1(z)F_2(z)$$
> 收敛域至少是两者收敛域的交集。`
  ),
  card(
    'ss-z-reversal-conjugate',
    'z 变换的时域反转与共轭',
    r`时域反转：
$$f(-n)\leftrightarrow F\left(\frac1z\right)$$
> 收敛域变为 $\dfrac1\beta<|z|<\dfrac1\alpha$。
共轭：
$$f^*(n)\leftrightarrow F^*(z^*)$$`
  ),
  card(
    'ss-z-integral',
    'z 域积分',
    r`$$\frac{f(n)}{n+m}\leftrightarrow
z^m\int_{z}^{\infty}\frac{F(\eta)}{\eta^{m+1}}\,\mathrm{d}\eta$$
> $m$ 为整数，且 $n+m>0$。`
  ),
  card(
    'ss-z-partial-sum',
    'z 变换的部分和',
    r`$$\sum_{m=-\infty}^{n}f(m)\leftrightarrow \frac{z}{z-1}F(z)$$
> 收敛域至少包含原收敛域与 $|z|>1$ 的交集。`
  ),
  card(
    'ss-z-initial',
    'z 变换的初值定理',
    r`若 $f(n)$ 是因果序列，则
$$f(0)=\lim_{z\to\infty}F(z).$$`
  ),
  card(
    'ss-z-final',
    'z 变换的终值定理',
    r`若 $f(n)$ 是因果序列，则
$$\lim_{n\to\infty}f(n)=\lim_{z\to1}(z-1)F(z).$$
> 只有 $n\to\infty$ 时 $f(n)$ 收敛才可使用。`
  ),
  card(
    'ss-z-pairs-basic',
    '常用 z 变换对：冲激、阶跃、指数与线性序列',
    r`$$\delta(n)\leftrightarrow 1,\qquad u(n)\leftrightarrow \frac{z}{z-1}\quad(|z|>1)$$
$$a^nu(n)\leftrightarrow \frac{z}{z-a}\quad(|z|>|a|)$$
$$nu(n)\leftrightarrow \frac{z}{(z-1)^2}\quad(|z|>1)$$
$$\frac{n(n-1)}{2}u(n)\leftrightarrow \frac{z}{(z-1)^3}\quad(|z|>1)$$
一般地：
$$\frac{n(n-1)\cdots(n-m+1)}{m!}u(n)
\leftrightarrow \frac{z}{(z-1)^{m+1}}\quad(|z|>1)$$
带尺度因子：
$$\frac{1}{a^m}a^n\frac{n(n-1)\cdots(n-m+1)}{m!}u(n)
\leftrightarrow \frac{z}{(z-a)^{m+1}}\quad(|z|>|a|)$$`
  ),
  card(
    'ss-z-pairs-exp-trig',
    '常用 z 变换对：复指数与正余弦序列',
    r`$$\mathrm{e}^{j\omega_0n}u(n)\leftrightarrow
\frac{z}{z-\mathrm{e}^{j\omega_0}}\quad(|z|>1)$$
$$\sin(\omega_0n)u(n)\leftrightarrow
\frac{z\sin\omega_0}{z^2-2z\cos\omega_0+1}\quad(|z|>1)$$
$$\cos(\omega_0n)u(n)\leftrightarrow
\frac{z^2-z\cos\omega_0}{z^2-2z\cos\omega_0+1}\quad(|z|>1)$$
$$\sin\left(\frac{\pi}{2}n\right)u(n)\leftrightarrow \frac{z}{z^2+1},
\qquad
\cos\left(\frac{\pi}{2}n\right)u(n)\leftrightarrow \frac{z^2}{z^2+1}
\quad(|z|>1)$$`
  ),
  card(
    'ss-z-pairs-damped-negative',
    '常用 z 变换对：阻尼正余弦与反因果序列',
    r`$$a^n\sin(\omega_0n)u(n)\leftrightarrow
\frac{az\sin\omega_0}{z^2-2az\cos\omega_0+a^2}\quad(|z|>|a|)$$
$$a^n\cos(\omega_0n)u(n)\leftrightarrow
\frac{z^2-az\cos\omega_0}{z^2-2az\cos\omega_0+a^2}\quad(|z|>|a|)$$
$$u(-n)\leftrightarrow \frac{1}{1-z}\quad(|z|<1)$$
$$-u(-n-1)\leftrightarrow \frac{z}{z-1}\quad(|z|<1)$$
$$-nu(-n-1)\leftrightarrow \frac{z}{(z-1)^2}\quad(|z|<1)$$
> 时间反转：若 $f(n)u(n)\leftrightarrow F(z)$（$|z|>R$），则 $f(-n)u(-n)\leftrightarrow F(1/z)$（$|z|<1/R$）。`
  ),
  card(
    'ss-z-plane-map',
    's 平面与 z 平面的映射关系',
    r`$$z=\mathrm{e}^{sT}=\rho\mathrm{e}^{j\theta}$$
$$\rho=\mathrm{e}^{\sigma T},\qquad \theta=\omega T$$
$$s=\frac1T\ln z=\frac1T\ln\rho+j\frac{\theta+2m\pi}{T},
\quad m=0,\pm1,\pm2,\dots$$
> 左半 $s$ 平面对应单位圆内；右半 $s$ 平面对应单位圆外；虚轴对应单位圆。`
  ),
];

// --- 11 系统函数、稳定性与状态方程 -----------------------------------------

const systemCards: ReciteCardContent[] = [
  card(
    'ss-system-eigen-continuous-exp',
    '连续系统的特征函数法：复指数输入',
    r`若输入为 $\mathrm{e}^{s_0t}$，且 $s_0$ 在 $H(s)$ 的收敛域内，则零状态响应为
$$H(s_0)\mathrm{e}^{s_0t}.$$
特别地，输入 $\mathrm{e}^{j\omega_0t}$ 时响应为
$$H(\omega_0)\mathrm{e}^{j\omega_0t}.$$
若输入为 $\mathrm{e}^{s_0t}u(t)$，且 $s_0$ 不是 $H(s)$ 的极点，则强迫响应为
$$H(s_0)\mathrm{e}^{s_0t}u(t).$$`
  ),
  card(
    'ss-system-eigen-continuous-sin',
    '连续系统的正弦稳态响应',
    r`因果稳定系统输入
$$A\sin(\omega_0t+\varphi_0)u(t),$$
稳态响应为
$$A|H(\omega_0)|\sin\left(\omega_0t+\varphi_0+\varphi(\omega_0)\right)u(t),$$
其中 $\varphi(\omega)=\arg H(\omega)$。
> 若输入正弦不带 $u(t)$，则稳态响应也不带 $u(t)$，形式相同。`
  ),
  card(
    'ss-system-eigen-discrete',
    '离散系统的特征函数法',
    r`因果稳定系统输入
$$A\sin(\omega_0n+\varphi)u(n),$$
稳态响应为
$$A|H(\mathrm{e}^{j\omega_0})|
\sin\left(\omega_0n+\varphi+\varphi(\omega_0)\right)u(n).$$
输入 $\mathrm{e}^{j\omega_0n}$ 时响应为 $H(\mathrm{e}^{j\omega_0})\mathrm{e}^{j\omega_0n}$。
> 若输入正弦不带 $u(n)$，则稳态响应也不带 $u(n)$。
若输入为 $a^n$，且 $a$ 在 $H(z)$ 的收敛域内，则零状态响应为 $H(a)a^n$；若 $a$ 不是 $H(z)$ 的极点，则 $a^nu(n)$ 的强迫响应为 $H(a)a^nu(n)$。`
  ),
  card(
    'ss-system-mason-formula',
    '梅森公式',
    r`$$H=\frac{1}{\Delta}\sum_i P_i\Delta_i$$
- $P_i$：第 $i$ 条前向通路的增益。
- $\Delta_i$：把第 $i$ 条前向通路去掉后得到的 $\Delta$。
- 前向通路：从输入节点到输出节点、不重复经过节点的路径。`
  ),
  card(
    'ss-system-mason-delta',
    '梅森公式中的特征式',
    r`$$\Delta=1-\sum_a L_a+\sum_{b,c}L_bL_c
-\sum_{d,e,f}L_dL_eL_f+\cdots$$
- $\sum L_a$：所有不同回路增益之和。
- $\sum L_bL_c$：所有两两不接触回路增益乘积之和。
- $\sum L_dL_eL_f$：所有三个互不接触回路增益乘积之和，依此类推。`
  ),
  card(
    'ss-system-routh-second',
    '二阶系统的劳斯判据',
    r`若 $H(s)$ 的分母为
$$s^2+\alpha s+\beta,$$
则极点全在左半平面的充要条件是
$$\alpha>0,\qquad \beta>0.$$`
  ),
  card(
    'ss-system-routh-third',
    '三阶系统的劳斯判据',
    r`若 $H(s)$ 的分母为
$$s^3+\alpha s^2+\beta s+\gamma,$$
则极点全在左半平面的充要条件是
$$\alpha>0,\quad \beta>0,\quad \gamma>0,\quad \alpha\beta>\gamma.$$`
  ),
  card(
    'ss-system-jury-second',
    '二阶系统的朱里准则',
    r`若 $H(z)$ 的分母为
$$z^2+\alpha z+\beta,$$
则两个根都在单位圆内的充要条件是
$$|\alpha|<1+\beta,\qquad |\beta|<1.$$`
  ),
  card(
    'ss-system-state-continuous-s',
    '连续系统状态方程的 s 域解',
    r`状态方程与输出方程：
$$\frac{\mathrm{d}}{\mathrm{d}t}\lambda(t)=A\lambda(t)+Be(t),
\qquad r(t)=C\lambda(t)+De(t)$$
拉氏变换：
$$\Lambda(s)=(sI-A)^{-1}\lambda(0_-)
+(sI-A)^{-1}BE(s)$$
$$R(s)=C(sI-A)^{-1}\lambda(0_-)
+\left[C(sI-A)^{-1}B+D\right]E(s)$$`
  ),
  card(
    'ss-system-state-continuous-time',
    '连续系统状态方程的时域解',
    r`对上式取拉氏逆变换：
$$\lambda(t)=\mathcal{L}^{-1}\left[(sI-A)^{-1}\lambda(0_-)\right]
+\mathrm{e}^{At}B*e(t)$$
$$r(t)=C\lambda_{zi}(t)+\left[C\mathrm{e}^{At}B+D\delta(t)\right]*e(t)$$
- 零输入项由状态转移矩阵 $\mathrm{e}^{At}$ 作用于初始状态。
- 零状态项为 $\mathrm{e}^{At}B$ 与 $e(t)$ 的卷积，输出再左乘 $C$ 并加上 $De(t)$。
> 先求 $(sI-A)^{-1}$，再做逆变换通常比直接求矩阵指数更清晰。`
  ),
  card(
    'ss-system-state-continuous-transition',
    '连续系统的状态转移矩阵',
    r`$$\Phi(s)=(sI-A)^{-1}$$
$$\mathrm{e}^{At}=\mathcal{L}^{-1}\left[(sI-A)^{-1}\right]$$
状态转移矩阵满足
$$\Phi(0)=I,\qquad \frac{\mathrm{d}}{\mathrm{d}t}\mathrm{e}^{At}=A\mathrm{e}^{At}.$$`
  ),
  card(
    'ss-system-state-discrete-z',
    '离散系统状态方程的 z 域解',
    r`$$\lambda(n+1)=A\lambda(n)+Bx(n),
\qquad y(n)=C\lambda(n)+Dx(n)$$
$$\Lambda(z)=(zI-A)^{-1}z\lambda(0)
+(zI-A)^{-1}BX(z)$$
$$Y(z)=C(zI-A)^{-1}z\lambda(0)
+\left[C(zI-A)^{-1}B+D\right]X(z)$$`
  ),
  card(
    'ss-system-state-discrete-transition',
    '离散系统的状态转移矩阵',
    r`$$\Phi(z)=(zI-A)^{-1}z$$
$$A^n=\mathcal{Z}^{-1}\left[(zI-A)^{-1}z\right]
=\mathcal{Z}^{-1}\left[(I-z^{-1}A)^{-1}\right]$$
$$A^{n-1}u(n-1)=\mathcal{Z}^{-1}\left[(zI-A)^{-1}\right]$$`
  ),
  card(
    'ss-system-function-s',
    '由状态方程求连续系统函数',
    r`$$H(s)=C(sI-A)^{-1}B+D
=\frac{C\operatorname{adj}(sI-A)B+D|sI-A|}{|sI-A|}$$
> 分母 $|sI-A|$ 的根就是系统极点。因果稳定要求它们全在左半平面。`
  ),
  card(
    'ss-system-function-z',
    '由状态方程求离散系统函数',
    r`$$H(z)=C(zI-A)^{-1}B+D
=\frac{C\operatorname{adj}(zI-A)B+D|zI-A|}{|zI-A|}$$
> 因果稳定要求 $|zI-A|=0$ 的根全在单位圆内。`
  ),
  card(
    'ss-system-stability-poles',
    '连续与离散系统的极点稳定性判据',
    r`- 连续因果系统：$H(s)$ 的极点全在左半平面 → 稳定；虚轴上有一阶极点 → 临界稳定；右半平面极点 → 不稳定。
- 离散因果系统：$H(z)$ 的极点全在单位圆内 → 稳定；单位圆上有一阶极点 → 临界稳定；单位圆外极点 → 不稳定。
> 稳定性只看极点位置，零点位置不影响系统稳定性。`
  ),
];

export const SIGNALS_RECITE_CHAPTERS: ReciteChapterContent[] = [
  ...SIGNALS_RECITE_CHAPTERS_PART_ONE,
  ...SIGNALS_RECITE_CHAPTERS_PART_TWO,
  chapter('laplace', 9, '拉普拉斯变换', 's 域分析与电路模型', laplaceCards),
  chapter('z-transform', 10, 'z 变换', '离散信号的复频域分析', zTransformCards),
  chapter(
    'system-analysis',
    11,
    '系统函数、稳定性与状态方程',
    '特征函数、梅森公式与状态空间',
    systemCards
  ),
];

export const SIGNALS_RECITE_SUBJECT: ReciteSubjectContent = {
  id: 'signals-systems',
  name: '信号与系统',
  subtitle: '公式与结论 · 分章背诵',
  description:
    '覆盖数学基础、冲激与卷积、时域分析、傅里叶分析、通信抽样、拉普拉斯与 z 变换、稳定性与状态方程。按章节拆分知识点，先自问再揭晓。',
  examLabel: '考研专业课 / 期末复习',
  status: 'available',
  sourceNote:
    '本模块公式与结论依据公开《信号与系统公式总结》（B站：风中醉风）及教材通用结果整理，仅供个人背诵自测；如涉版权请联系站点邮箱删除。',
  chapters: SIGNALS_RECITE_CHAPTERS,
};

const attachFigures = (subject: ReciteSubjectContent): ReciteSubjectContent => ({
  ...subject,
  chapters: subject.chapters.map((chapter) => ({
    ...chapter,
    cards: chapter.cards.map((card) => {
      const figures = RECITE_FIGURES[card.id];
      return figures?.length ? { ...card, figures } : card;
    }),
  })),
});

export const RECITE_BANK: ReciteSubjectContent[] = [
  SIGNALS_RECITE_SUBJECT,
  BIOELECTRONICS_RECITE_SUBJECT,
  DSP_RECITE_SUBJECT,
].map(attachFigures);
