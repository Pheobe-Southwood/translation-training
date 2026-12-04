import type {
  ReciteSubjectContent,
  ReciteChapterContent,
  ReciteCardContent,
} from '../../shared/recite.js';

/**
 * 知识点背诵内容库：DSP（数字信号处理）。
 *
 * 内容依据公开的 DFS、DTFT、匹配滤波器、FIR/IIR 笔记，
 * 以及《2027 芝麻 801 考研 DSP 补充讲义》整理；
 * 只保留概念、性质、公式与设计结论，不收录详细推导和例题。
 * 内容库仅在服务端加载，不会进入客户端 bundle。
 */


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

const dsp_dfs_cards: ReciteCardContent[] = [
  card('dsp-dfs-01', "DFS 的定义与系数周期", "设 $x(n)$ 是周期为 $N$ 的周期序列，基波数字角频率 $\\omega_0=\\frac{2\\pi}{N}$，旋转因子 $W_N=e^{-j2\\pi/N}$。\n分析式（DFS 正变换）：\n$$X(k)=\\sum_{n=0}^{N-1}x(n)e^{-jk\\omega_0 n}=\\sum_{n=0}^{N-1}x(n)W_N^{kn}.$$\n综合式（DFS 反变换）：\n$$x(n)=\\frac1N\\sum_{k=0}^{N-1}X(k)e^{jk\\omega_0 n}.$$\n- $X(k)$ 也是周期为 $N$ 的序列：$X(k+N)=X(k)$。\n- 一个周期内只有 $N$ 个独立谐波。"),
  card('dsp-dfs-02', "DFS 与连续周期信号傅里叶级数的区别", "连续周期信号（周期 $T$，$\\Omega_0=2\\pi/T$）：\n$$f(t)=\\sum_{n=-\\infty}^{\\infty}F_ne^{jn\\Omega_0t},\\qquad F_n=\\frac1T\\int_Tf(t)e^{-jn\\Omega_0t}dt.$$\n离散周期序列（周期 $N$，$\\omega_0=2\\pi/N$）：\n$$x(n)=\\frac1N\\sum_{k=0}^{N-1}X(k)e^{jk\\omega_0n},\\qquad X(k)=\\sum_{n=0}^{N-1}x(n)e^{-jk\\omega_0n}.$$\n区别：连续周期信号一般有无穷多个谐波；离散周期序列在一个周期内只有 $N$ 个独立复指数，DFS 系数按 $N$ 周期重复，且求和有限，不存在连续 FS 的收敛问题。"),
  card('dsp-dfs-03', "DFS 基函数的正交性与独立谐波数", "DFS 基函数在长度 $N$ 内正交：\n$$\\sum_{n=0}^{N-1}e^{j2\\pi(k-l)n/N}=\n\\begin{cases}N,&k=l\\pmod N,\\\\0,&k\\ne l\\pmod N.\\end{cases}$$\n因此只有 $N$ 个独立复指数；频率相差 $2\\pi/N$ 整数倍的复指数序列相同，所以 DFS 系数周期为 $N$。"),
  card('dsp-dfs-04', "DFS 的线性、时移与频移", "设 $x(n)\\leftrightarrow X(k)$、$y(n)\\leftrightarrow Y(k)$，周期均为 $N$。\n- 线性：$ax(n)+by(n)\\leftrightarrow aX(k)+bY(k)$。\n- 时移：$x((n-n_0)\\bmod N)\\leftrightarrow e^{-j2\\pi kn_0/N}X(k)$。\n- 频移：$e^{j2\\pi mn/N}x(n)\\leftrightarrow X((k-m)\\bmod N)$。"),
  card('dsp-dfs-05', "DFS 的共轭、反转与实序列对称性", "- 共轭：$x^*(n)\\leftrightarrow X^*((-k)\\bmod N)$。\n- 时间反转：$x((-n)\\bmod N)\\leftrightarrow X((-k)\\bmod N)$。\n若 $x(n)$ 为实序列：\n$$X(k)=X^*((-k)\\bmod N),$$\n即 $|X(k)|$ 偶对称、相位奇对称；实部偶对称、虚部奇对称。\n- 实偶序列：$X(k)$ 为实偶序列；实奇序列：$X(k)$ 为纯虚奇序列。"),
  card('dsp-dfs-06', "DFS 的周期卷积定理", "两个周期均为 $N$ 的序列，周期卷积定义为\n$$y(n)=\\sum_{r=0}^{N-1}x(r)h((n-r)\\bmod N).$$\n则\n$$y(n)\\leftrightarrow Y(k)=X(k)H(k).$$\n计算时先取两序列的一个周期做普通线性卷积，再把结果以 $N$ 为周期延拓（重叠部分相加）后取主值。"),
  card('dsp-dfs-07', "DFS 的相乘性质", "若 $x(n)y(n)$ 的周期为 $N$，则\n$$x(n)y(n)\\leftrightarrow \\frac1N\\sum_{l=0}^{N-1}X(l)Y((k-l)\\bmod N),$$\n即两序列 DFS 系数的周期卷积再乘 $1/N$。"),
  card('dsp-dfs-08', "DFS 的差分与求和性质", "一阶差分：\n$$x(n)-x(n-1)\\leftrightarrow (1-e^{-j2\\pi k/N})X(k).$$\n累加：若 $X(0)=\\sum_{n=0}^{N-1}x(n)=0$，则\n$$\\sum_{m=-\\infty}^{n}x(m)\\leftrightarrow \\frac{X(k)}{1-e^{-j2\\pi k/N}},\\quad k\\ne0,$$\n且 $k=0$ 分量为零。非零均值时周期累加不收敛。"),
  card('dsp-dfs-09', "DFS 的 Parseval 定理", "$$\\sum_{n=0}^{N-1}|x(n)|^2=\\frac1N\\sum_{k=0}^{N-1}|X(k)|^2.$$\n平均功率\n$$P=\\frac1N\\sum_{n=0}^{N-1}|x(n)|^2=\\frac1{N^2}\\sum_{k=0}^{N-1}|X(k)|^2.$$"),
  card('dsp-dfs-10', "常用 DFS 变换对", "周期为 $N$：\n- 周期冲激串 $\\sum_{r=-\\infty}^{\\infty}\\delta(n-rN)\\leftrightarrow1$。\n- 常数 $1\\leftrightarrow N\\delta(k)$（$0\\le k\\le N-1$）。\n- 复指数 $e^{j2\\pi mn/N}\\leftrightarrow N\\delta((k-m)\\bmod N)$。"),
  card('dsp-dfs-11', "周期矩形脉冲序列的 DFS", "周期为 $N$，在一个周期内 $x(n)=1\\ (|n|\\le N_1)$、其余为 $0$：\n$$X(k)=\\frac{\\sin[\\pi k(2N_1+1)/N]}{\\sin(\\pi k/N)},\\quad k\\ne0,$$\n$$X(0)=2N_1+1.$$\n这是离散周期矩形脉冲的 DFS 系数，呈“sinc 型”旁瓣。"),
  card('dsp-dfs-12', "DFS 的时域扩展与频域重复", "设 $x(n)$ 周期为 $N$，$X(k)$ 为未归一化 DFS 系数。定义\n$$x_{(m)}(n)=\\begin{cases}x(n/m),&m\\mid n,\\\\0,&m\\nmid n.\\end{cases}$$\n则 $x_{(m)}(n)$ 的周期为 $mN$，其 DFS 系数满足\n$$X_{mN}(k)=X_N(k\\bmod N),$$\n即频域系数以 $N$ 为周期重复 $m$ 次（频域尺度变换）。"),
];

const dsp_dtft_basic_cards: ReciteCardContent[] = [
  card('dsp-dtft-basic-01', "DTFT的定义与反变换", "$$X(e^{j\\omega})=\\sum_{n=-\\infty}^{\\infty}x(n)e^{-j\\omega n}$$\n$$x(n)=\\frac{1}{2\\pi}\\int_{2\\pi}X(e^{j\\omega})e^{j\\omega n}\\,d\\omega$$\n- 正变换：序列 $x(n)$ 的DTFT $X(e^{j\\omega})$ 是 $\\omega$ 的连续函数。\n- 反变换：积分区间 $\\int_{2\\pi}$ 表示任意一个长度为 $2\\pi$ 的区间（如 $[-\\pi,\\pi)$）。"),
  card('dsp-dtft-basic-02', "DTFT的周期性", "$$X(e^{j(\\omega+2\\pi)})=X(e^{j\\omega})$$\n因为 $e^{-j\\omega n}$ 对 $\\omega$ 以 $2\\pi$ 为周期：\n$$e^{-j(\\omega+2\\pi)n}=e^{-j\\omega n}\\cdot e^{-j2\\pi n}=e^{-j\\omega n}$$\nDTFT 由这些复指数项叠加而成，所以 $X(e^{j\\omega})$ 是 $\\omega$ 的周期函数，周期为 $2\\pi$。这是DTFT区别于连续时间傅里叶变换的重要特点。"),
  card('dsp-dtft-basic-03', "DTFT与z变换的关系", "z变换\n$$X(z)=\\sum_{n=-\\infty}^{\\infty}x(n)z^{-n}$$\n与DTFT的关系：\n$$X(e^{j\\omega})=X(z)\\big|_{z=e^{j\\omega}}$$\n- 成立前提：$X(z)$ 的收敛域包含单位圆 $|z|=1$。\n- 即DTFT是z变换在单位圆上的取值（类比：连续时间中FT是拉氏变换在虚轴 $s=j\\Omega$ 上的特例）。"),
  card('dsp-dtft-basic-04', "DTFT与连续时间傅里叶变换的关系", "对 $x(t)$ 以间隔 $T$ 理想抽样：\n$$x_s(t)=\\sum_{n=-\\infty}^{\\infty}x(nT)\\,\\delta(t-nT).$$\n其连续时间傅里叶变换为\n$$X_s(j\\omega)=\\sum_{n=-\\infty}^{\\infty}x(nT)e^{-j\\omega nT}.$$\n令归一化数字频率 $\\Omega=\\omega T$，得\n$$X(e^{j\\Omega})=\\sum_{n=-\\infty}^{\\infty}x(nT)e^{-j\\Omega n}=X_s\\!\\left(j\\frac{\\Omega}{T}\\right).$$\n- $X(e^{j\\Omega})$ 是 $\\Omega$ 的周期函数（周期 $2\\pi$），即抽样使频谱沿频率轴以 $\\omega_s=\\frac{2\\pi}{T}$ 为周期重复。\n- 取 $T=1$ 即得标准定义 $X(e^{j\\omega})=\\sum_{n=-\\infty}^{\\infty}x(n)e^{-j\\omega n}$。"),
  card('dsp-dtft-basic-05', "DTFT与DFS的关系", "DFS（周期为 $N$，$\\omega_0=\\frac{2\\pi}{N}$）：\n$$x(n)=\\sum_{k=\\langle N\\rangle}a_k e^{jk\\omega_0 n},\\qquad a_k=\\frac{1}{N}\\sum_{n=\\langle N\\rangle}x(n)e^{-jk\\omega_0 n}$$\n令 $N\\to\\infty$：$\\omega_0\\to0$，$k\\omega_0\\to\\omega$，$a_k\\to0$，但 $Na_k$ 趋于有限值，定义\n$$X(e^{j\\omega})=\\lim_{N\\to\\infty}N a_k$$\n即DFS系数乘以 $N$ 的极限为DTFT：离散频谱过渡为连续的周期频谱。"),
  card('dsp-dtft-basic-06', "DTFT的收敛条件", "绝对可和（充分条件）：\n$$\\sum_{n=-\\infty}^{\\infty}|x(n)|<\\infty$$\n从z变换看：若 $X(z)$ 的收敛域包含单位圆，则DTFT存在，因为\n$$\\sum_{n}|x(n)e^{-j\\omega n}|=\\sum_{n}|x(n)|<\\infty\\quad(|e^{-j\\omega n}|=1)$$\n绝对可和不是必要条件：$u(n)$、常数、正弦等序列可用冲激函数（广义DTFT）表示其频谱。"),
  card('dsp-dtft-basic-07', "序列端点值与频谱的关系", "$$X(e^{j0})=\\sum_{n=-\\infty}^{\\infty}x(n)$$\n$$x(0)=\\frac{1}{2\\pi}\\int_{2\\pi}X(e^{j\\omega})\\,d\\omega$$\n- 前者：频谱在 $\\omega=0$ 处的值等于序列各样本之和。\n- 后者：序列在 $n=0$ 处的值等于频谱在一个周期上的平均值。\n- 与连续时间FT的 $F(0)=\\int_{-\\infty}^{\\infty}f(t)\\,dt$、$f(0)=\\frac{1}{2\\pi}\\int_{-\\infty}^{\\infty}F(\\omega)\\,d\\omega$ 相对应。"),
  card('dsp-dtft-basic-08', "单位冲激序列的DTFT", "$$\\delta(n)\\leftrightarrow 1$$\n$$\\delta(n-n_0)\\leftrightarrow e^{-j\\omega n_0}$$\n由定义 $\\sum_{n}\\delta(n)e^{-j\\omega n}=1$；再结合时移性质得第二式。"),
  card('dsp-dtft-basic-09', "常数序列的DTFT", "$$1\\leftrightarrow 2\\pi\\sum_{l=-\\infty}^{\\infty}\\delta(\\omega-2\\pi l)$$\n常数（直流）序列的频谱是周期为 $2\\pi$ 的冲激串：每个周期内 $\\omega=0$ 处强度为 $2\\pi$。"),
  card('dsp-dtft-basic-10', "复指数序列的DTFT", "$$e^{j\\omega_0 n}\\leftrightarrow 2\\pi\\sum_{l=-\\infty}^{\\infty}\\delta(\\omega-\\omega_0-2\\pi l)$$\n$$e^{-j\\omega_0 n}\\leftrightarrow 2\\pi\\sum_{l=-\\infty}^{\\infty}\\delta(\\omega+\\omega_0-2\\pi l)$$\n特例：$\\omega_0=\\pi$ 时 $e^{j\\pi n}=(-1)^n$，\n$$(-1)^n\\leftrightarrow 2\\pi\\sum_{l=-\\infty}^{\\infty}\\delta(\\omega-\\pi-2\\pi l)$$"),
  card('dsp-dtft-basic-11', "正弦余弦序列的DTFT", "$$\\cos\\omega_0 n\\leftrightarrow\\pi\\sum_{l=-\\infty}^{\\infty}\\left[\\delta(\\omega-\\omega_0-2\\pi l)+\\delta(\\omega+\\omega_0-2\\pi l)\\right]$$\n$$\\sin\\omega_0 n\\leftrightarrow\\frac{\\pi}{j}\\sum_{l=-\\infty}^{\\infty}\\left[\\delta(\\omega-\\omega_0-2\\pi l)-\\delta(\\omega+\\omega_0-2\\pi l)\\right]$$\n（$\\frac{\\pi}{j}=-j\\pi$）频谱为位于 $\\pm\\omega_0+2\\pi l$ 处的冲激：余弦的冲激强度为 $\\pi$；正弦在 $+\\omega_0$ 处为 $-j\\pi$、在 $-\\omega_0$ 处为 $+j\\pi$。\n> 正、负频率的冲激成共轭对。"),
  card('dsp-dtft-basic-12', "指数衰减序列的DTFT", "$$a^n u(n)\\leftrightarrow\\frac{1}{1-ae^{-j\\omega}},\\qquad |a|<1$$\n由等比级数求和：$\\sum_{n=0}^{\\infty}(ae^{-j\\omega})^n=\\frac{1}{1-ae^{-j\\omega}}$，收敛要求 $|ae^{-j\\omega}|=|a|<1$。"),
  card('dsp-dtft-basic-13', "幂乘序列族的DTFT", "$$(n+1)a^n u(n)\\leftrightarrow\\frac{1}{(1-ae^{-j\\omega})^2},\\qquad |a|<1$$\n$$\\frac{(n+2)(n+1)}{2}a^n u(n)\\leftrightarrow\\frac{1}{(1-ae^{-j\\omega})^3}$$\n一般地\n$$\\frac{(n+r-1)!}{n!\\,(r-1)!}a^n u(n)\\leftrightarrow\\frac{1}{(1-ae^{-j\\omega})^r},\\qquad |a|<1,\\ r=1,2,\\dots$$\n可由频域微分性质（逐次乘 $n$）从 $a^nu(n)$ 的变换对推出。"),
  card('dsp-dtft-basic-14', "双边指数序列的DTFT", "$$a^{|n|}\\leftrightarrow\\frac{1-a^2}{1-2a\\cos\\omega+a^2},\\qquad |a|<1$$\n推导要点：拆成 $n\\ge0$ 与 $n<0$ 两段等比级数求和，通分后利用 $e^{j\\omega}+e^{-j\\omega}=2\\cos\\omega$。"),
  card('dsp-dtft-basic-15', "单位阶跃序列的DTFT", "$$u(n)\\leftrightarrow\\frac{1}{1-e^{-j\\omega}}+\\pi\\sum_{k=-\\infty}^{\\infty}\\delta(\\omega-2\\pi k)$$\n- 可由 $u(n)=\\sum_{m=-\\infty}^{n}\\delta(m)$ 及累加性质得到（此时 $X(e^{j0})=1$）。\n- 冲激串项体现阶跃序列的直流（平均）分量。"),
  card('dsp-dtft-basic-16', "矩形序列的DTFT", "$$x(n)=\\begin{cases}1,&|n|\\le N_1\\\\0,&|n|>N_1\\end{cases}\\quad\\longleftrightarrow\\quad X(e^{j\\omega})=\\frac{\\sin\\left[\\omega\\left(N_1+\\frac12\\right)\\right]}{\\sin\\left(\\frac{\\omega}{2}\\right)}$$\n等价实形式：$X(e^{j\\omega})=1+2\\sum_{n=1}^{N_1}\\cos(\\omega n)$。其图形是周期为 $2\\pi$ 的“sinc型”函数，与连续 $Sa$ 函数不同（这里是周期的）。"),
  card('dsp-dtft-basic-17', "抽样函数类序列的DTFT", "$$\\frac{\\sin Wn}{\\pi n}=\\frac{W}{\\pi}\\mathrm{Sa}(Wn)\\quad\\longleftrightarrow\\quad\nX(e^{j\\omega})=\\begin{cases}1,&0\\le|\\omega|\\le W\\\\0,&W<|\\omega|\\le\\pi\\end{cases}$$\n频谱以 $2\\pi$ 为周期重复，即理想低通的矩形谱；要求 $0<W<\\pi$。\n类似地，\n$$\\mathrm{Sa}(an)\\quad\\longleftrightarrow\\quad\nX(e^{j\\omega})=\\begin{cases}\\dfrac{\\pi}{a},&|\\omega|\\le a\\\\[2pt]0,&a<|\\omega|\\le\\pi\\end{cases}\\qquad(0<a<\\pi),$$\n并按 $2\\pi$ 周期延拓。\n> 按笔记约定 $\\mathrm{Sa}(x)=\\frac{\\sin x}{x}$（非归一化），$\\mathrm{sinc}(x)=\\frac{\\sin\\pi x}{\\pi x}$。"),
  card('dsp-dtft-basic-18', "周期序列的DTFT通式", "设 $x(n)$ 为周期序列，周期为 $N$，其DFS展开为\n$$x(n)=\\sum_{k=\\langle N\\rangle}a_k e^{jk\\frac{2\\pi}{N}n},\\qquad a_k=\\frac{1}{N}\\sum_{n=\\langle N\\rangle}x(n)W_N^{kn}\\ \\ \\left(W_N=e^{-j\\frac{2\\pi}{N}}\\right)$$\n则\n$$X(e^{j\\omega})=2\\pi\\sum_{k=-\\infty}^{\\infty}a_k\\delta\\left(\\omega-\\frac{2\\pi k}{N}\\right)$$\n频谱是间隔 $\\frac{2\\pi}{N}$、强度 $2\\pi a_k$ 的冲激串；因 $a_k$ 以 $N$ 为周期，冲激谱逐周期重复。"),
  card('dsp-dtft-basic-19', "周期序列频谱系数的求法", "周期序列的频谱系数 $a_k$ 有两种求法。\n\n第一种：按DFS定义直接求\n$$a_k=\\frac{1}{N}\\sum_{n=\\langle N\\rangle}x(n)e^{-jk\\frac{2\\pi}{N}n}$$\n第二种：取一个周期 $x_0(n)$（如 $n=0,1,\\dots,N-1$），先求其DTFT\n$$X_0(e^{j\\omega})=\\sum_{n=0}^{N-1}x_0(n)e^{-j\\omega n}$$\n则 $a_k$ 等于 $X_0(e^{j\\omega})$ 在 $\\omega=k\\frac{2\\pi}{N}$ 处的值除以 $N$：\n$$a_k=\\frac{1}{N}X_0(e^{j\\omega})\\Big|_{\\omega=k\\frac{2\\pi}{N}}$$"),
  card('dsp-dtft-basic-20', "周期冲激串的DTFT", "$$\\sum_{k=-\\infty}^{\\infty}\\delta(n-kN)\\quad\\longleftrightarrow\\quad\\frac{2\\pi}{N}\\sum_{k=-\\infty}^{\\infty}\\delta\\left(\\omega-\\frac{2\\pi k}{N}\\right)$$\n该周期冲激串的DFS系数为 $a_k=\\frac{1}{N}$，代入周期序列DTFT通式即得：频谱是间隔 $\\frac{2\\pi}{N}$、强度 $\\frac{2\\pi}{N}$ 的冲激串。"),
  card('dsp-dtft-basic-21', "三角谱序列的DTFT", "$$\\frac{\\pi}{W}\\left[\\frac{\\sin(Wn)}{\\pi n}\\right]^2\\quad\\longleftrightarrow\\quad X(e^{j\\omega})$$\n在 $[-\\pi,\\pi]$ 内 $X(e^{j\\omega})$ 为三角形谱：$\\omega=0$ 处峰值为 $1$，在 $\\omega=\\pm2W$ 处降为 $0$，再以 $2\\pi$ 为周期重复。要求 $0<W<\\frac{\\pi}{2}$，否则相邻三角形谱交叠。"),
];

const dsp_dtft_props_cards: ReciteCardContent[] = [
  card('dsp-dtft-props-01', "线性与时移性质", "$$a\\,x_1(n)+b\\,x_2(n)\\leftrightarrow aX_1(e^{j\\omega})+bX_2(e^{j\\omega})$$\n$$x(n-n_0)\\leftrightarrow X(e^{j\\omega})\\,e^{-j\\omega n_0}$$\n- 时移只改变相位，不改变幅度谱。\n- 例：$\\delta(n-n_0)\\leftrightarrow e^{-j\\omega n_0}$。"),
  card('dsp-dtft-props-02', "频移与调制性质", "$$e^{j\\omega_0 n}x(n)\\leftrightarrow X(e^{j(\\omega-\\omega_0)})$$\n$$e^{-j\\omega_0 n}x(n)\\leftrightarrow X(e^{j(\\omega+\\omega_0)})$$\n调制（乘余弦）：\n$$\\cos(\\omega_0 n)x(n)\\leftrightarrow\\frac{1}{2}\\left[X(e^{j(\\omega-\\omega_0)})+X(e^{j(\\omega+\\omega_0)})\\right]$$\n即把原频谱分别搬移到 $\\pm\\omega_0$ 处、幅度减半后叠加。特例：频移 $\\pi$ 时\n$$h_{hp}(n)=(-1)^n h_{lp}(n),\\qquad H_{hp}(e^{j\\omega})=H_{lp}(e^{j(\\omega-\\pi)})$$\n可实现低通到高通的转换。"),
  card('dsp-dtft-props-03', "调制不产生混叠的条件", "设 $x(n)$ 的频谱只在 $|\\omega|\\le\\omega_c$ 内非零，与 $\\cos(\\omega_s n)$ 相乘后频谱被搬移到 $\\pm\\omega_s$ 处。要保证两份谱不重叠、也不超出 $[-\\pi,\\pi]$ 造成折叠（混叠），需\n$$\\omega_c<\\omega_s<\\pi-\\omega_c$$\n> 注意：$\\omega_s$ 为调制（搬移）频率；$\\omega_c$ 为信号频谱的正频率边界，因此该条件要求 $\\omega_c<\\frac{\\pi}{2}$。"),
  card('dsp-dtft-props-04', "差分性质", "$$\\nabla x(n)=x(n)-x(n-1)\\leftrightarrow(1-e^{-j\\omega})X(e^{j\\omega})$$\n类比连续时间的微分性质：一阶差分对应乘 $(1-e^{-j\\omega})$。"),
  card('dsp-dtft-props-05', "累加性质", "$$y(n)=\\sum_{m=-\\infty}^{n}x(m)\\leftrightarrow\\frac{X(e^{j\\omega})}{1-e^{-j\\omega}}+\\pi X(e^{j0})\\sum_{k=-\\infty}^{\\infty}\\delta(\\omega-2\\pi k)$$\n- 冲激项来自序列的直流（平均）分量，系数为 $\\pi X(e^{j0})=\\pi\\sum_{n}x(n)$。\n- 类比连续时间的积分性质。"),
  card('dsp-dtft-props-06', "时间反转性质", "$$x(-n)\\leftrightarrow X(e^{-j\\omega})$$\n时间反转对应频域反转（$\\omega\\to-\\omega$）。"),
  card('dsp-dtft-props-07', "时域扩展性质", "$$x_{(k)}(n)=\\begin{cases}x\\left(\\frac{n}{k}\\right),&n=kr,\\ r\\in\\mathbb{Z}\\\\0,&n\\ne kr\\end{cases}$$\n则\n$$x_{(k)}(n)\\leftrightarrow X(e^{jk\\omega})$$\n即时域在相邻样本间插入 $k-1$ 个零、展宽为原来的 $k$ 倍，频域压缩为原来的 $\\frac{1}{k}$。"),
  card('dsp-dtft-props-08', "频域微分性质", "$$n\\,x(n)\\leftrightarrow j\\frac{dX(e^{j\\omega})}{d\\omega}$$\n由 $X(e^{j\\omega})=\\sum_{n}x(n)e^{-j\\omega n}$ 两边对 $\\omega$ 求导、再乘以 $j$ 即得（时域乘 $n$ 对应频域微分）。"),
  card('dsp-dtft-props-09', "卷积性质", "$$y(n)=x(n)*h(n)\\leftrightarrow Y(e^{j\\omega})=X(e^{j\\omega})H(e^{j\\omega})$$\n时域卷积对应频域相乘，这是用DTFT分析LTI系统的核心：把卷积化为乘法，求出 $Y(e^{j\\omega})$ 后再反变换得 $y(n)$。"),
  card('dsp-dtft-props-10', "相乘性质", "$$y(n)=x_1(n)x_2(n)\\leftrightarrow Y(e^{j\\omega})=\\frac{1}{2\\pi}\\int_{2\\pi}X_1(e^{j\\theta})X_2(e^{j(\\omega-\\theta)})\\,d\\theta$$\n即频域周期卷积。计算时可先在一个周期上做普通卷积，再把结果以 $2\\pi$ 为周期延拓。"),
  card('dsp-dtft-props-11', "帕塞瓦尔定理", "$$\\sum_{n=-\\infty}^{\\infty}|x(n)|^2=\\frac{1}{2\\pi}\\int_{2\\pi}|X(e^{j\\omega})|^2\\,d\\omega$$\n- 左边为序列的总能量；$|X(e^{j\\omega})|^2$ 称为能量密度谱。"),
  card('dsp-dtft-props-12', "共轭对称性", "$$x^*(n)\\leftrightarrow X^*(e^{-j\\omega})$$\n若 $x(n)$ 为实序列（$x(n)=x^*(n)$），则\n$$X(e^{j\\omega})=X^*(e^{-j\\omega})$$\n即实序列的DTFT共轭对称：幅度谱为偶函数、相位谱为奇函数。"),
  card('dsp-dtft-props-13', "实序列的奇偶虚实对应", "设 $x(n)$ 为实序列，$x_e(n)=\\frac{x(n)+x(-n)}{2}$，$x_o(n)=\\frac{x(n)-x(-n)}{2}$，则\n$$x_e(n)\\leftrightarrow\\operatorname{Re}\\left[X(e^{j\\omega})\\right]$$\n$$x_o(n)\\leftrightarrow j\\operatorname{Im}\\left[X(e^{j\\omega})\\right]$$\n- 实序列频谱：实部为偶函数、虚部为奇函数；幅度为偶函数、相位为奇函数。\n- 奇偶虚实对应在DTFT中同样成立：实偶↔实偶，实奇↔虚奇，虚偶↔虚偶，虚奇↔实奇。"),
  card('dsp-dtft-props-14', "频率响应的定义与求法", "LTI系统的频率响应是单位冲激响应 $h(n)$ 的DTFT：\n$$H(e^{j\\omega})=\\sum_{n=-\\infty}^{\\infty}h(n)e^{-j\\omega n}=\\frac{Y(e^{j\\omega})}{X(e^{j\\omega})}$$\n- 求法：对差分方程两边取DTFT，利用时移性质解出 $H(e^{j\\omega})=\\frac{Y(e^{j\\omega})}{X(e^{j\\omega})}$。\n- 充分条件：系统稳定，$\\sum_{n}|h(n)|<\\infty$（此时 $H(e^{j\\omega})$ 绝对收敛）。\n- 不是必要条件：例如理想低通 $h(n)=\\frac{\\sin(\\omega_c n)}{\\pi n}$ 不绝对可和，但DTFT仍存在（广义DTFT）。"),
  card('dsp-dtft-props-15', "复指数与正弦输入下的响应", "若输入 $x(n)=e^{j\\omega_0 n}$，LTI系统的零状态响应为\n$$y(n)=H(e^{j\\omega_0})e^{j\\omega_0 n}=|H(e^{j\\omega_0})|\\,e^{j(\\omega_0 n+\\varphi(\\omega_0))}$$\n其中 $\\varphi(\\omega_0)=\\arg H(e^{j\\omega_0})$。即 $e^{j\\omega_0 n}$ 是系统的特征函数，$H(e^{j\\omega_0})$ 为特征值。\n若输入实正弦 $A\\sin(\\omega_0 n+\\varphi)$，对实系统输出为\n$$A\\,|H(e^{j\\omega_0})|\\sin\\left(\\omega_0 n+\\varphi+\\varphi(\\omega_0)\\right)$$"),
  card('dsp-dtft-props-16', "周期序列通过LTI系统", "周期为 $N$ 的序列输入LTI系统，用DFS分析最方便：\n$$x(n)=\\sum_{k=\\langle N\\rangle}a_k e^{jk\\frac{2\\pi}{N}n}\\ \\Longrightarrow\\ y(n)=\\sum_{k=\\langle N\\rangle}a_k H\\left(e^{j\\frac{2\\pi k}{N}}\\right)e^{jk\\frac{2\\pi}{N}n}$$\n- 每个复指数分量只乘该频率处的频率响应，输出仍为周期 $N$ 的序列。\n- 关键：求出DFS系数 $a_k$ 与 $H(e^{j\\omega})$。也可用DTFT（$Y(e^{j\\omega})=X(e^{j\\omega})H(e^{j\\omega})$ 再反变换），但比较麻烦。"),
];

const dsp_dft_cards: ReciteCardContent[] = [
  card('dsp-dft-01', "DFT的正变换与反变换", "设有限长序列 $x(n)$ 长度为 $N$（$0\\le n\\le N-1$），旋转因子 $W_N=e^{-j2\\pi/N}$。\n\n正变换：\n\n$$X(k)=\\sum_{n=0}^{N-1}x(n)W_N^{kn}=\\sum_{n=0}^{N-1}x(n)e^{-j\\frac{2\\pi}{N}kn},\\quad k=0,1,\\dots,N-1$$\n\n反变换：\n\n$$x(n)=\\frac{1}{N}\\sum_{k=0}^{N-1}X(k)W_N^{-kn},\\quad n=0,1,\\dots,N-1$$\n\n$X(k)$ 隐含周期为 $N$，即 $X(k+N)=X(k)$。"),
  card('dsp-dft-02', "DFT与Z变换、DTFT的关系", "$X(k)$ 是 $Z$ 变换在单位圆上的抽样：\n$$X(k)=X(z)\\big|_{z=e^{j\\frac{2\\pi}{N}k}=W_N^{-k}}.$$\n它也是 DTFT 在 $[0,2\\pi)$ 上以 $\\frac{2\\pi}{N}$ 为间隔的等间隔抽样：\n$$X(k)=X(e^{j\\omega})\\big|_{\\omega=\\frac{2\\pi}{N}k}.$$\n当 $N\\ge L$（$L$ 为序列长度）时，$N$ 点 DFT 与 $X(k)$、$X(z)$、$X(e^{j\\omega})$ 相互唯一确定。"),
  card('dsp-dft-03', "DFT与DFS的关系", "对 $L$ 点序列作周期延拓：\n$$\\tilde x[n]=\\sum_{r=-\\infty}^{+\\infty}x[n+rN].$$\n当 $N\\ge L$ 时，其 DFS 系数 $\\tilde X[k]$ 等于 DTFT 的等间隔抽样\n$$X(e^{j\\omega})\\big|_{\\omega=k\\frac{2\\pi}{N}};$$\n取主值即得 DFT：\n$$x_N[n]=\\tilde x[n]R_N[n],\\quad X(k)=\\tilde X[k]R_N[k].$$\n因此 DFT 是 DFS 取主值（只取一个周期），隐含周期性是 DFT 的重要特点。"),
  card('dsp-dft-04', "不同点数DFT之间的关系", "对同一 $L$ 点序列补零作不同点数的 DFT：点数越多，对 DTFT 的抽样越密，但 DTFT 本身不变。\n$$X_{2N}(2k)=X_N(k),\\quad k=0,1,\\dots,N-1$$\n特别地，$X_4(k)=X_8(2k)=X_{16}(4k)$。"),
  card('dsp-dft-05', "频域采样定理", "对 $L$ 点序列的 DTFT $X(e^{j\\omega})$ 以 $\\frac{2\\pi}{N}$ 为间隔采样 $N$ 点，再作 IDFT：\n- $N\\ge L$：可无失真恢复，等价于时域末尾补零到 $N$ 点；\n- $N<L$：时域发生混叠（周期延拓相互重叠），IDFT 得到的是 $x(n)$ 以 $N$ 为周期延拓后的主值序列。\n\n> 结论：频域采样点数 $N$ 不能小于序列长度 $L$，否则时域混叠。"),
  card('dsp-dft-06', "补零对频谱分析的影响", "对序列补零使 DFT 点数 $N$ 增大：\n- 不变：DTFT $X(e^{j\\omega})$ 本身不变；\n- 改变：频谱抽样点增多、抽样位置改变，谱线更密，可减小栅栏效应；\n- 局限：补零不增加信号的有效数据长度 $T_0=NT$，不能提高频率分辨率。\n\n> 提高频率分辨率只能靠增大有效数据长度 $T_0$。"),
  card('dsp-dft-07', "圆周卷积及其与线性卷积的关系", "设 $x(n)$、$h(n)$ 均为 $N$ 点序列，圆周卷积：\n$$y_c(n)=\\left[\\sum_{m=0}^{N-1}x(m)h\\big((n-m)_N\\big)\\right]R_N(n),$$\n其中 $(n-m)_N$ 表示 $(n-m)$ 对 $N$ 取模。\n- 与线性卷积的关系：当 $N\\ge L+M-1$（$L$、$M$ 为两序列长度）时，$y_c(n)$ 的一个周期就是线性卷积 $y_l(n)$。"),
  card('dsp-dft-08', "DFT的主要性质", "- 线性：$\\text{DFT}[ax_1(n)+bx_2(n)]=aX_1(k)+bX_2(k)$（同 $N$ 点）。\n- 循环移位：$\\text{DFT}[x((n-m)_N)]=W_N^{km}X(k)$。\n- 循环卷积定理：$\\text{DFT}[x(n)\\circledast h(n)]=X(k)H(k)$。\n- 共轭对称：实序列满足 $X((N-k))_N=X^*(k)$。\n- 帕塞瓦尔定理：$\\sum_{n=0}^{N-1}|x(n)|^2=\\frac{1}{N}\\sum_{k=0}^{N-1}|X(k)|^2$。"),
  card('dsp-dft-09', "用DFT计算线性卷积的条件与步骤", "- 条件：$N\\ge L+M-1$（$L$、$M$ 为两序列长度）；用 FFT 时取 $N=2^m\\ge L+M-1$。点数不足会发生圆周卷积混叠，结果错误。\n- 步骤：$x(n)$ 补零到 $N$ 点后作 $N$ 点 DFT 得 $X(k)$；$h(n)$ 补零到 $N$ 点后作 $N$ 点 DFT 得 $H(k)$；$Y(k)=X(k)H(k)$；对 $Y(k)$ 作 $N$ 点 IDFT 得 $y(n)=x(n)*h(n)$。"),
  card('dsp-dft-10', "DFT法计算线性卷积的运算量", "作 2 次 $N$ 点 FFT、1 次 $N$ 点 IFFT 和 1 次逐点相乘：\n- 复数乘法：$3\\cdot\\frac{N}{2}\\log_2 N+N$ 次；\n- 复数加法：$3N\\log_2 N$ 次。\n点数 $N$ 较大时，比直接时域卷积（约 $LM$ 次乘法）更省。"),
  card('dsp-dft-11', "直接DFT法算线性卷积的弊病与改进", "两个弊病：\n- 需要保存 $x(n)$ 的全部序列值，且要做很长点数的 DFT，存储与计算都不现实；\n- 必须采集完全部输入样本才能输出滤波结果，不适合实时处理。\n\n改进：对 $x(n)$ 分段处理，采用重叠相加法或重叠保留法（分段卷积）。"),
];

const dsp_fft_cards: ReciteCardContent[] = [
  card('dsp-fft-01', "基2 FFT的基本思想", "把 $N=2^M$ 点 DFT 按 $n$ 的奇偶分解为两个 $N/2$ 点 DFT，再合成 $N$ 点 DFT，逐级分解到 2 点 DFT。\n- 该算法称按时间抽选的基-2 FFT（库利—图基算法），共 $M=\\log_2 N$ 级；\n- 每级有 $N/2$ 个蝶形运算。"),
  card('dsp-fft-02', "DIT蝶形运算", "DIT 的基本蝶形（$k=0,1,\\dots,N/2-1$）：\n$$X(k)=G(k)+W_N^kH(k)$$\n$$X(k+N/2)=G(k)-W_N^kH(k)$$\n其中 $G(k)$、$H(k)$ 为两个 $N/2$ 点 DFT 的输出。\n- 每个蝶形：1 次复数乘法、2 次复数加法；\n- 采用原位（同址）运算。"),
  card('dsp-fft-03', "DIT算法的运算量", "$N=2^M$ 点 DFT 用基-2 DIT FFT 计算：\n- 共 $M=\\log_2 N$ 级，每级 $N/2$ 个蝶形；\n- 复数乘法：$\\frac{MN}{2}=\\frac{N}{2}\\log_2 N$ 次；\n- 复数加法：$MN=N\\log_2 N$ 次。\n- 直接 DFT 约需 $N^2$ 次复数乘法，FFT 把运算量从 $O(N^2)$ 降到 $O(N\\log_2 N)$。"),
  card('dsp-fft-04', "码位倒置", "码位倒读：把序号的二进制表示首尾颠倒，再重新读成十进制。\n- $N=8$ 时：$0,1,2,3,4,5,6,7$ 对应 $0,4,2,6,1,5,3,7$；\n- DIT 实现时按倒位序输入、自然顺序输出。"),
  card('dsp-fft-05', "DIF算法原理与蝶形", "按 $k$ 的奇偶分解，令（$n=0,1,\\dots,N/2-1$）：\n$$x_1(n)=x(n)+x(n+N/2),\\quad x_2(n)=\\big[x(n)-x(n+N/2)\\big]W_N^n.$$\n则\n$$X(2r)=\\sum_{n=0}^{N/2-1}x_1(n)W_{N/2}^{nr},\\quad X(2r+1)=\\sum_{n=0}^{N/2-1}x_2(n)W_{N/2}^{nr}.$$\nDIF 蝶形：上支直接相加；下支先相减再乘 $W_N^n$。每个蝶形仍为 1 次复乘、2 次复加。"),
  card('dsp-fft-06', "DIF算法的流程特点", "- 自然顺序输入、倒位序输出（与 DIT 相反）；\n- 同址（原位）运算；\n- 运算量与 DIT 相同：$\\frac{N}{2}\\log_2 N$ 次复数乘法、$N\\log_2 N$ 次复数加法。"),
  card('dsp-fft-07', "用FFT计算IFFT的方法", "利用共轭把 IDFT 化为 DFT 计算：\n$$x(n)=\\frac{1}{N}\\sum_{k=0}^{N-1}X(k)W_N^{-kn}=\\frac{1}{N}\\left[\\sum_{k=0}^{N-1}X^*(k)W_N^{kn}\\right]^*=\\frac{1}{N}\\big\\{\\text{DFT}[X^*(k)]\\big\\}^*$$\n流程：$X(k)\\to X^*(k)\\to$ 作 $N$ 点 FFT $\\to$ 取共轭并乘 $\\frac{1}{N}\\to x(n)$。\n\n> 优点：同一套 FFT 程序/硬件即可同时完成 FFT 与 IFFT。"),
  card('dsp-fft-08', "基-2 FFT 的点数要求与补零", "基-2 FFT 要求 $N=2^M$。若 $N$ 不满足，可在序列末尾补零到 $2^M$ 点再做 FFT：\n- 补零不改变 DTFT $X(e^{j\\omega})$，只改变频域抽样点数和位置；\n- 若用 FFT 做线性卷积，补零后的点数还必须满足 $N\\ge L+M-1$。"),
];

const dsp_spectrum_cards: ReciteCardContent[] = [
  card('dsp-spectrum-01', "DFT谱分析的流程与三种失真", "处理流程：连续信号采样为 $x(n)$ → 加窗截断为 $x_N(n)$ → 作 $L$ 点 DFT（$L\\ge N$）得 $X(k)$。\n每个环节各引入一种频谱失真：\n- 采样环节：频谱混叠；\n- 加窗环节：频谱泄漏；\n- DFT 环节（频域离散抽样）：栅栏效应。"),
  card('dsp-spectrum-02', "DFT谱线与连续频率的对应", "$L$ 点 DFT 的第 $k$ 条谱线对应连续频率（$f_s=1/T$，$\\Omega_s=2\\pi f_s$）：\n- $0\\le k<L/2$：$\\Omega=k\\frac{2\\pi}{LT}=k\\frac{\\Omega_s}{L}$，$f=k\\frac{f_s}{L}$；\n- $k=L/2$：对应最高频率 $f_s/2$；\n- $L/2<k\\le L-1$：$\\Omega=(k-L)\\frac{2\\pi}{LT}=(k-L)\\frac{\\Omega_s}{L}$，$f=(k-L)\\frac{f_s}{L}$。\n\n谱线间隔为 $\\frac{f_s}{L}$。"),
  card('dsp-spectrum-03', "采样混叠现象及减小方法", "实际信号通常不是严格带限的（高频有逐渐减小的拖尾），采样时频谱一定会出现混叠，无法完全避免，只能减小混叠误差。\n- 方法一：采样前加抗混叠低通滤波器，滤除 $f>f_s/2$ 的高频分量；\n- 方法二：减小采样间隔 $T$，即提高采样频率 $f_s$。\n\n> 采样定理要求 $f_s\\ge 2f_m$（$f_m$ 为信号最高频率）。"),
  card('dsp-spectrum-04', "加窗与频谱泄漏", "加窗（截断）：\n$$x_N(n)=x(n)w_N(n)$$\n$$X_N(e^{j\\omega})=\\frac{1}{2\\pi}X(e^{j\\omega})\\circledast W_N(e^{j\\omega})=\\frac{1}{2\\pi}\\int_{-\\pi}^{\\pi}X(e^{j\\theta})W_N(e^{j(\\omega-\\theta)})\\,d\\theta$$\n频域卷积使原来集中的谱线向两边扩散，出现振荡、拖尾、频带变宽，即频谱泄漏。"),
  card('dsp-spectrum-05', "矩形窗的频谱特性", "矩形窗：$w_N(n)=R_N(n)$，在 $0\\le n\\le N-1$ 内取 $1$，其余取 $0$。\n$$W_N(e^{j\\omega})=\\frac{\\sin(\\omega N/2)}{\\sin(\\omega/2)}e^{-j\\omega\\frac{N-1}{2}}$$\n- 主瓣宽度 $\\frac{4\\pi}{N}$（零点在 $\\omega=\\pm\\frac{2\\pi}{N}$）；\n- 第一旁瓣峰值比主瓣低约 $13.46$ dB，即 $\\left|\\frac{W_N(e^{j3\\pi/N})}{W_N(e^{j0})}\\right|\\approx\\frac{2}{3\\pi}\\approx0.2122$。"),
  card('dsp-spectrum-06', "频率分辨率与数据长度", "当 DFT 点数取数据长度 $N$ 时，相邻谱线间隔为\n$$F_0=\\frac{1}{T_0}=\\frac{1}{NT}=\\frac{f_s}{N},$$\n其中 $T_0=NT=N/f_s$ 为有效数据长度（采集信号时间），$T$ 为采样间隔。\n- 频率分辨率由 $T_0$ 决定；补零到 $L>N$ 点时，显示的谱线间隔变为 $f_s/L$，但物理分辨率仍由 $T_0$ 决定，不能提高。\n- 提高频率分辨率的唯一办法：增加数据的有效长度 $T_0$。"),
  card('dsp-spectrum-07', "两个相近频率的可分辨条件", "矩形窗主瓣宽度 $\\frac{4\\pi}{N}$ 决定了对相邻频率的分辨能力。两个谱峰恰好能分开（两主瓣不混叠）的条件：\n$$\\Delta\\omega\\ge\\frac{4\\pi}{N}=2\\cdot\\frac{2\\pi}{N}\\ \\Longrightarrow\\ \\Delta f\\ge\\frac{2f_s}{N}=\\frac{2}{T_0}=2F_0$$\n即两峰至少相隔 2 个谱线间隔。"),
  card('dsp-spectrum-08', "常用窗函数的时域表达式", "长度均为 $N$，$R_N(n)$ 为矩形窗。\n- 矩形窗：$R_N(n)=u(n)-u(n-N)$\n- 三角窗：$0\\le n\\le\\frac{N-1}{2}$ 时 $w(n)=\\frac{2n}{N-1}$；$\\frac{N-1}{2}\\le n\\le N-1$ 时 $w(n)=2-\\frac{2n}{N-1}$\n- 汉宁窗（Hanning）：$w(n)=\\frac{1}{2}\\left[1-\\cos\\frac{2\\pi n}{N-1}\\right]R_N(n)$\n- 海明窗（Hamming）：$w(n)=\\left[0.54-0.46\\cos\\frac{2\\pi n}{N-1}\\right]R_N(n)$\n- 布莱克曼窗：$w(n)=\\left[0.42-0.5\\cos\\frac{2\\pi n}{N-1}+0.08\\cos\\frac{4\\pi n}{N-1}\\right]R_N(n)$"),
  card('dsp-spectrum-09', "六种窗函数的性能指标", "- 矩形窗：旁瓣峰值 $-13\\,\\mathrm{dB}$，主瓣宽度 $\\dfrac{4\\pi}{N}$，过渡带宽 $\\dfrac{1.8\\pi}{N}$，阻带最小衰减 $21\\,\\mathrm{dB}$，通带边沿衰减 $0.815\\,\\mathrm{dB}$。\n- 三角窗：$-25\\,\\mathrm{dB}$，$\\dfrac{8\\pi}{N}$，$\\dfrac{6.1\\pi}{N}$，$25\\,\\mathrm{dB}$，$0.503\\,\\mathrm{dB}$。\n- 汉宁窗：$-31\\,\\mathrm{dB}$，$\\dfrac{8\\pi}{N}$，$\\dfrac{6.2\\pi}{N}$，$44\\,\\mathrm{dB}$，$0.055\\,\\mathrm{dB}$。\n- 海明窗：$-41\\,\\mathrm{dB}$，$\\dfrac{8\\pi}{N}$，$\\dfrac{6.6\\pi}{N}$，$53\\,\\mathrm{dB}$，$0.021\\,\\mathrm{dB}$。\n- 布莱克曼窗：$-57\\,\\mathrm{dB}$，$\\dfrac{12\\pi}{N}$，$\\dfrac{11\\pi}{N}$，$74\\,\\mathrm{dB}$，$0.00173\\,\\mathrm{dB}$。\n- 凯泽窗（$\\beta=7.865$）：$-57\\,\\mathrm{dB}$，$\\dfrac{10\\pi}{N}$，$\\dfrac{10\\pi}{N}$，$80\\,\\mathrm{dB}$，$0.000868\\,\\mathrm{dB}$。\n\n> 表中为工程近似值，主瓣宽度、过渡带宽均与 $N$ 成反比；阻带最小衰减随窗形固定，增大 $N$ 不能改善。表中数值据程佩青《数字信号处理》窗函数表；讲义正文只要求会查表。"),
  card('dsp-spectrum-10', "改善频谱泄漏的方法", "- 增大窗宽 $N$（增大数据长度 $T_0=NT$）：主瓣变窄，泄漏范围减小；\n- 采用缓变型窗（汉宁、海明、布莱克曼等）：旁瓣幅度更小，减小谱间串扰；但主瓣可能变宽，频率分辨率下降。\n\n> 主瓣宽度与旁瓣衰减是一对矛盾，选窗需折中。"),
  card('dsp-spectrum-11', "栅栏效应", "DFT 只给出 $\\frac{f_s}{L}$ 等间隔的离散频谱值：\n$$X(k)=X_N(e^{j\\omega})\\big|_{\\omega=k\\frac{2\\pi}{L}}$$\n两条谱线之间的频谱值未知，如同隔着栅栏看连续频谱，称为栅栏效应。\n- 改善：增大 DFT 点数 $L$；\n- 途径一：$T_0$ 不变时提高 $f_s$，增加时域采样点数（此时数据 $x(n)$ 随之改变）；\n- 途径二：在有效数据后直接补零，作更高点数的 DFT。"),
  card('dsp-spectrum-12', "谱分析参数选取原则", "设要求频率分辨率 $F_0$、信号最高频率 $f_m$，$N$ 取 $2$ 的整数幂：\n- 抗混叠：$f_s\\ge 2f_m$，即 $T\\le\\frac{1}{2f_m}$；\n- 分辨率：$T_0=NT\\ge\\frac{1}{F_0}$，即 $N\\ge\\frac{f_s}{F_0}$；\n- 栅栏：DFT 点数 $L\\ge N$（可补零到更大的 $L$）。\n\n> 抽样点数取 $2$ 的整数幂是为使用基-2 FFT。"),
];

const dsp_matched_cards: ReciteCardContent[] = [
  card('dsp-matched-01', "匹配滤波器的定义", "设信号 $s(t)$ 在区间 $(0,T)$ 之外为零，则 $s(t)$ 的匹配滤波器的冲激响应为\n$$h(t)=K s^*(T-t)$$\n频率响应为\n$$H(j\\omega)=K S^*(j\\omega)e^{-j\\omega T}$$\n其中 $S(j\\omega)$ 为 $s(t)$ 的频谱，$K$ 为常数（一般取 $K=1$）。"),
  card('dsp-matched-02', "实信号的匹配滤波器", "一般取 $K=1$。\n- 若 $s(t)$ 为实信号，则 $S^*(j\\omega)=S(-j\\omega)$，于是\n$$h(t)=s(T-t),\\qquad H(j\\omega)=S(-j\\omega)e^{-j\\omega T}$$\n- 即冲激响应是 $s(t)$ 反褶后再在时间上右移 $T$。"),
  card('dsp-matched-03', "匹配滤波器的输出与自相关", "当输入为 $s(t)$ 时，匹配滤波器的输出为\n$$y(t)=s(t)*h(t)=\\int_{-\\infty}^{\\infty}s(\\tau)s[T-(t-\\tau)]\\,d\\tau$$\n$$=\\int_{-\\infty}^{\\infty}s(\\tau)s(\\tau+T-t)\\,d\\tau=\\int_{-\\infty}^{\\infty}s(\\tau)s[\\tau-(t-T)]\\,d\\tau=R_{ss}(t-T)$$\n$R_{ss}(\\tau)$ 为 $s(t)$ 的自相关函数。即：输出等于自相关函数 $R_{ss}(t)$ 向右平移 $T$。"),
  card('dsp-matched-04', "匹配滤波器输出峰值的位置与大小", "- 自相关函数在 $\\tau=0$ 处偶对称，所以 $R_{ss}(t-T)$ 在 $t=T$ 处对称。\n- 输出最大值出现在 $t=T$ 时刻，其大小为\n$$R_{ss}(0)=\\int_{-\\infty}^{\\infty}s^2(t)\\,dt=E$$\n即信号 $s(t)$ 的能量。"),
  card('dsp-matched-05', "匹配滤波器判断信号匹配程度", "用固定的匹配滤波器处理未知输入：\n- 若在 $T$ 附近出现明显峰值，说明输入信号与目标信号相似；\n- 若无明显峰值，则说明输入与目标信号不相似，或噪声过强。"),
  card('dsp-matched-06', "匹配滤波器检测信号延时", "取 $h(t)=s(T-t)$，输入 $f(t)=s(t-t_0)$，则输出\n$$y(t)=s(T-t)*s(t-t_0)=R_{ss}(t-t_0-T)=R_{ss}[t-(t_0+T)]$$\n输出峰值出现在 $t=t_0+T$，相对匹配滤波器的固有峰值时刻 $T$ 平移了 $t_0$，故 $t_0$ 即输入信号的延时。\n> 有噪声时只要峰值足够清晰也能检测延时；自相关主峰越尖锐，越容易定位。"),
  card('dsp-matched-07', "最大输出信噪比", "白噪声背景下，实信号 $s(t)$ 的匹配滤波器\n$$h(t)=s(T-t)$$\n使 $t=T$ 时刻的输出信噪比最大：\n$$\\mathrm{SNR}_{\\max}=\\frac{2E}{N_0},\\qquad E=\\int_{-\\infty}^{\\infty}s^2(t)\\,dt,$$\n其中噪声为双边功率谱密度 $N_0/2$ 的白噪声。最大输出信噪比只取决于信号能量 $E$ 和噪声功率谱密度，与信号波形无关。\n> 教材补充。若采用单边功率谱密度 $N_0$，系数会相差 2 倍，答题时先看题目约定。"),
  card('dsp-matched-08', "色噪声下的广义匹配滤波器", "若噪声功率谱为 $S_n(f)$（双边谱），广义匹配滤波器的频率响应为\n$$H(f)=K\\frac{S^*(f)}{S_n(f)}e^{-j2\\pi fT},$$\n最大输出信噪比为\n$$\\mathrm{SNR}_{\\max}=\\int_{-\\infty}^{\\infty}\\frac{|S(f)|^2}{S_n(f)}\\,df.$$\n白噪声 $S_n(f)=N_0/2$ 时化为 $\\mathrm{SNR}_{\\max}=2E/N_0$。\n> 教材补充：色噪声下按双边功率谱密度定义。"),
  card('dsp-matched-09', "匹配滤波器的因果性与相关器实现", "$h(t)=s(T-t)$ 在 $t<0$ 时可能非零。若要求滤波器因果，需选 $T$ 不小于信号持续时间，使 $s(T-t)=0\\ (t<0)$。\n匹配滤波器后接 $t=T$ 时刻采样，输出为\n$$y(T)=\\int_{-\\infty}^{\\infty}r(\\tau)s(\\tau)\\,d\\tau,$$\n因此“匹配滤波器 + 采样”等效于相关接收机，可用于信号检测和延时估计。\n> 教材补充：相关器实现与因果性约束。"),
];

const dsp_filter_basics_cards: ReciteCardContent[] = [
  card('dsp-filter-basics-01', "FIR系统的定义与系统函数", "FIR 即有限冲激响应：冲激响应是有限长序列，一般形式为\n$$h(n)=\\sum_{k=0}^{M}b_k\\delta(n-k)=b_0\\delta(n)+b_1\\delta(n-1)+\\cdots+b_M\\delta(n-M)$$\n$$H(z)=\\sum_{k=0}^{M}b_kz^{-k}=\\frac{b_0z^{M}+b_1z^{M-1}+\\cdots+b_M}{z^{M}}$$\n- 有零点；除 $z=0$ 处的 $M$ 重极点外，无其它极点。\n- 若长度为 $N$（即 $M=N-1$），则有 $h(n)=h(0)\\delta(n)+h(1)\\delta(n-1)+\\cdots+h(N-1)\\delta(n-(N-1))$。"),
  card('dsp-filter-basics-02', "IIR系统的定义与系统函数", "IIR 即无限冲激响应：冲激响应是无限长序列（不是有限个冲激相加）。比较一般的系统函数为\n$$H(z)=\\frac{\\sum_{k=0}^{M}b_kz^{-k}}{1+\\sum_{r=1}^{N}a_rz^{-r}}$$\n属于既有零点又有极点的形式。"),
  card('dsp-filter-basics-03', "递归结构与非递归结构", "- **IIR 通常采用递归结构**：$H(z)$ 含分母多项式，差分方程含反馈，输出与过去的输出有关；例如 $h(n)=a^nu(n)$，$H(z)=\\frac{1}{1-az^{-1}}$，对应 $y(n)=x(n)+ay(n-1)$。\n- **FIR 通常采用非递归结构**：$H(z)=\\sum_{k=0}^{M}h(k)z^{-k}$，输出只与当前和有限个过去输入有关；例如 $y(n)=x(n)+x(n-1)+2x(n-2)$。\n> 递归/非递归是**实现结构**的分类，不等同于 FIR/IIR：IIR 也可用非递归结构实现，FIR 也可用递归结构实现。"),
  card('dsp-filter-basics-04', "FIR与IIR的稳定性", "- FIR 的 $h(n)$ 只有有限个非零值，$\\sum_n|h(n)|<\\infty$，因此 FIR 系统一定是稳定系统。\n- IIR 需要具体判断：因果 IIR 系统稳定的充要条件是全部极点位于单位圆内，即 $|p_i|<1$。"),
  card('dsp-filter-basics-05', "FIR与IIR的实现资源比较", "在实现相同的幅频特性时：\n- FIR 通常需要更高的阶次 $N$；直接型需要 $N-1$ 个延迟单元、$N$ 个乘法器。\n- IIR 的阶次通常低得多，但存在反馈，极点位置会影响稳定性。\n- 因此 FIR 往往需要更多延时、乘法和加法资源，但容易获得严格线性相位；IIR 资源较省，但一般不能实现严格线性相位。"),
];

const dsp_iir_design_cards: ReciteCardContent[] = [
  card('dsp-iir-design-01', "数字滤波器的分类与设计方法", "按单位冲激响应的长度，数字滤波器分为两类：\n- FIR：有限长单位冲激响应数字滤波器；\n- IIR：无限长单位冲激响应数字滤波器。\n\nIIR 主要有两种设计方法：脉冲响应不变法和双线性变换法，二者都是先设计模拟滤波器 $H_a(s)$，再映射为数字滤波器 $H(z)$。\n\nFIR 的设计：先讨论具有广义线性相位的 FIR 滤波器，再用窗函数法或频率抽样法逼近理想频率响应。"),
  card('dsp-iir-design-02', "脉冲响应不变法的实现思路", "- 先设计模拟滤波器 $H_a(s)$，再对其单位冲激响应 $h_a(t)$ 以 $T$ 等间隔采样，得 $h(n)=h_a(nT)$，最后取 Z 变换。\n- 设 $H_a(s)=\\sum_k\\frac{A_k}{s-p_k}$，则 $h_a(t)=\\sum_kA_ke^{p_kt}u(t)$，采样并取 Z 变换：\n$$H(z)=\\sum_k\\frac{A_k}{1-e^{p_kT}z^{-1}}$$\n- 极点映射为 $z=e^{sT}$：左半 $s$ 平面映射到单位圆内，稳定极点仍稳定。\n- 数字频率与模拟频率的关系为 $\\omega=\\Omega T$，是线性对应。"),
  card('dsp-iir-design-03', "脉冲响应不变法的设计步骤", "- Step1：把数字频率指标换算成模拟频率指标，$\\Omega_i=\\dfrac{\\omega_i}{T}$，衰减指标 $\\alpha_i$ 不变。\n- Step2：按模拟技术指标设计模拟滤波器 $H_a(s)$。\n- Step3：将 $H_a(s)$ 展开为部分分式，求拉氏逆变换得 $h_a(t)$；以 $T$ 采样得 $h(n)=h_a(nT)$，取 Z 变换得 $H(z)$。"),
  card('dsp-iir-design-04', "脉冲响应不变法的频谱混叠", "- 数字频响是模拟频响按 $\\Omega_s=\\dfrac{2\\pi}{T}$ 周期延拓后的叠加：\n$$H(e^{j\\omega})=\\frac{1}{T}\\sum_{k=-\\infty}^{+\\infty}H_a\\!\\left(j\\frac{\\omega-2\\pi k}{T}\\right)$$\n- 实际的模拟滤波器都不是带限的，故混叠不可避免，只是低通、带通时混叠较小。\n- 混叠发生在数字域 $\\omega=\\pm\\pi$ 附近的高频端，严重时甚至使数字滤波器不满足技术指标。"),
  card('dsp-iir-design-05', "脉冲响应不变法的适用性与优缺点", "- 缺点：Step3 中在数字域 $\\omega=\\pm\\pi$ 附近产生频谱混叠，严重时不能满足技术指标；故只能设计低通和带通，不能设计高通及带阻。\n- 优点：频率变换 $\\omega=\\Omega T$ 是线性的；当 $H_a(j\\Omega)$ 带限且 $\\Omega_m\\le\\dfrac{\\pi}{T}$ 时，$H(e^{j\\omega})$ 与 $H_a(j\\Omega)$ 的频谱特性完全相同，时域中二者冲激响应形状一致。\n- 但模拟滤波器不可能真正带限，所以只能尽量减小混叠。"),
  card('dsp-iir-design-06', "双线性变换的映射关系", "- 映射公式：\n$$s=\\frac{2}{T}\\cdot\\frac{1-z^{-1}}{1+z^{-1}}$$\n- 整个 $s$ 平面虚轴 $\\Omega\\in(-\\infty,+\\infty)$ 单值地映射到单位圆一周 $\\omega\\in(-\\pi,\\pi)$；左半 $s$ 平面映射到单位圆内，右半平面映射到单位圆外，故稳定极点仍稳定。\n- 因为是单值映射，数字频响不会发生混叠。"),
  card('dsp-iir-design-07', "双线性变换的频率畸变与预畸变", "- 频率映射是非线性的：\n$$\\Omega=\\frac{2}{T}\\tan\\frac{\\omega}{2},\\qquad \\omega=2\\arctan\\frac{\\Omega T}{2}.$$\n- $\\omega=0$ 附近近似线性；$\\omega\\to\\pi$ 时 $\\Omega\\to+\\infty$，整个模拟频率轴被压缩到数字频带 $(-\\pi,\\pi)$ 内，高频段被强烈压缩。\n- 设计时先用 $\\Omega_i=\\dfrac{2}{T}\\tan\\dfrac{\\omega_i}{2}$ 把数字频率指标换算为模拟频率指标（预畸变），衰减指标 $\\alpha_i$ 不变，可校正边界频率。\n- 由于是非线性畸变，双线性变换主要用于设计幅频响应为分段常数的滤波器（低通、带通、高通、带阻）。"),
  card('dsp-iir-design-08', "双线性变换法的设计步骤", "- Step1：预畸变，把数字频率指标转换为模拟频率指标：$\\Omega_i=\\dfrac{2}{T}\\tan\\dfrac{\\omega_i}{2}$，衰减指标不变。（低通时 $\\Omega_p=\\dfrac{2}{T}\\tan\\dfrac{\\omega_p}{2}$，$\\Omega_s=\\dfrac{2}{T}\\tan\\dfrac{\\omega_s}{2}$，$\\alpha_p$、$\\alpha_s$ 不变）\n- Step2：由模拟技术指标设计模拟滤波器 $H_a(s)$。\n- Step3：用双线性变换把 $H_a(s)$ 转换为 $H(z)$：\n$$H(z)=H_a\\!\\left(\\frac{2}{T}\\frac{1-z^{-1}}{1+z^{-1}}\\right)$$\n双线性变换不会混叠，故除低通、带通外，也能设计高通、带阻滤波器。"),
  card('dsp-iir-design-09', "脉冲响应不变法与双线性变换法的比较", "- 脉冲响应不变法：$\\omega=\\Omega T$ 是线性映射；存在频谱混叠，只适合低通、带通滤波器。\n- 双线性变换法：$s=\\frac{2}{T}\\frac{1-z^{-1}}{1+z^{-1}}$，$\\Omega=\\frac{2}{T}\\tan\\frac{\\omega}{2}$；无混叠，但频率轴非线性压缩，需要预畸变；适合幅频响应为分段常数的低通、高通、带通、带阻。\n- 两者都是先设计模拟滤波器 $H_a(s)$，再映射为数字滤波器 $H(z)$。"),
];

const dsp_fir_design_cards: ReciteCardContent[] = [
  card('dsp-fir-design-01', "线性相位与广义线性相位的定义", "$H(e^{j\\omega})=|H(e^{j\\omega})|e^{j\\varphi(\\omega)}$ 中，$|H(e^{j\\omega})|$ 称为幅频响应，$\\varphi(\\omega)$ 称为相频响应。若\n$$\\varphi(\\omega)=-\\omega\\tau$$\n则称系统是线性相位系统。\n\n$H(e^{j\\omega})=H(\\omega)e^{j\\theta(\\omega)}$（其中 $H(\\omega)$ 为可正可负的实函数）中，$H(\\omega)$ 称为幅度函数，$\\theta(\\omega)$ 称为相位函数。若\n$$\\theta(\\omega)=-\\omega\\tau+\\beta$$\n其中 $\\tau$、$\\beta$ 为常数。\n则称系统是广义线性相位系统。\n\n> $H(\\omega)$ 与 $|H(e^{j\\omega})|$ 不一样：$|H(e^{j\\omega})|$ 偶对称，但 $H(\\omega)$ 未必。"),
  card('dsp-fir-design-02', "FIR 具有线性相位的条件", "FIR 数字滤波器具有线性相位（广义线性相位）的充分条件：\n- 时域条件：$h(n)=\\pm h(N-1-n)$（偶对称取 $+$，奇对称取 $-$）；\n- Z 域条件：$H(z)=\\pm H(z^{-1})z^{-(N-1)}$。\n\n即单位冲激响应关于中点 $\\dfrac{N-1}{2}$ 偶对称或奇对称。"),
  card('dsp-fir-design-03', "线性相位 FIR 的四种类型", "- I 型：$h(n)$ 偶对称，$N$ 为奇数；$\\theta(\\omega)=-\\omega\\dfrac{N-1}{2}$；$H(\\omega)$ 在 $\\omega=0,\\pi$ 处均为偶对称。\n- II 型：$h(n)$ 偶对称，$N$ 为偶数；$\\theta(\\omega)=-\\omega\\dfrac{N-1}{2}$；$H(\\omega)$ 在 $\\omega=0$ 处偶对称、$\\omega=\\pi$ 处奇对称，$z=-1$ 处必有零点。\n- III 型：$h(n)$ 奇对称，$N$ 为奇数；$\\theta(\\omega)=\\dfrac{\\pi}{2}-\\omega\\dfrac{N-1}{2}$；$H(\\omega)$ 在 $\\omega=0,\\pi$ 处均为奇对称，$z=\\pm1$ 处必有零点。\n- IV 型：$h(n)$ 奇对称，$N$ 为偶数；$\\theta(\\omega)=\\dfrac{\\pi}{2}-\\omega\\dfrac{N-1}{2}$；$H(\\omega)$ 在 $\\omega=0$ 处奇对称、$\\omega=\\pi$ 处偶对称，$z=1$ 处必有零点。"),
  card('dsp-fir-design-04', "四类线性相位 FIR 的适用范围", "- I 型（偶对称、$N$ 奇）：低通、高通、带通、带阻四类都适用。\n- II 型（偶对称、$N$ 偶）：只能用于低通、带通，不能设计高通、带阻。\n- III 型（奇对称、$N$ 奇）：带通、微分器、离散希尔伯特变换器。\n- IV 型（奇对称、$N$ 偶）：高通、带通、微分器、离散希尔伯特变换器。"),
  card('dsp-fir-design-05', "线性相位 FIR 的零点分布规律", "- $M$ 阶 FIR 在 Z 平面上有 $M$ 个零点：\n$$H(z)=h(0)\\prod_{j=1}^{M}(1-a_jz^{-1})$$\n- 实际系统 $h(n)$ 为实序列，故 $H(z)$ 的复零点一定共轭成对。\n- 又因线性相位 $H(z)=\\pm H(z^{-1})z^{-M}$，若 $z=re^{j\\theta}$ 是零点，则 $z^{-1}=\\dfrac{1}{r}e^{-j\\theta}$ 也是零点（互为倒数）。\n由此零点分布只有四种情况：\n- ① $r\\ne1$ 且 $\\theta\\ne0,\\pi$：$re^{\\pm j\\theta}$、$\\dfrac{1}{r}e^{\\pm j\\theta}$ 四个零点成组；\n- ② $r=1$ 且 $\\theta\\ne0,\\pi$：$e^{\\pm j\\theta}$，单位圆上一对共轭零点；\n- ③ $\\theta=0$ 或 $\\pi$、$r\\ne1$：$c$ 与 $\\dfrac{1}{c}$，一对互为倒数的实零点；\n- ④ $r=1$ 且 $\\theta=0$ 或 $\\pi$：零点为 $z=\\pm1$。"),
  card('dsp-fir-design-06', "线性相位 FIR 的四种基本构成单元", "- ① 四点成组：$(1-re^{j\\theta}z^{-1})(1-re^{-j\\theta}z^{-1})\\left(1-\\dfrac{1}{r}e^{j\\theta}z^{-1}\\right)\\left(1-\\dfrac{1}{r}e^{-j\\theta}z^{-1}\\right)=1+az^{-1}+bz^{-2}+az^{-3}+z^{-4}$\n- ② 单位圆上的共轭零点对：$(1-e^{j\\theta}z^{-1})(1-e^{-j\\theta}z^{-1})=1+az^{-1}+z^{-2}$\n- ③ 实轴上互为倒数的零点对：$(1-cz^{-1})\\left(1-\\dfrac{1}{c}z^{-1}\\right)=1+az^{-1}+z^{-2}$\n- ④ $z=\\pm1$ 处的零点：$1-z^{-1}$ 和 $1+z^{-1}$\n\n任意具有线性相位 FIR 的系统函数，必是以上四种基本单元的级联。"),
  card('dsp-fir-design-07', "理想低通滤波器的单位冲激响应", "取第一类线性相位 $\\theta_d(\\omega)=-\\omega\\dfrac{N-1}{2}$，幅度函数\n$$H_d(\\omega)=\\begin{cases}1, & |\\omega|<\\omega_c\\\\ 0, & \\omega_c<|\\omega|<\\pi\\end{cases}$$\n则\n$$h_d(n)=\\frac{1}{2\\pi}\\int_{-\\omega_c}^{\\omega_c}e^{-j\\omega\\frac{N-1}{2}}e^{j\\omega n}\\,\\mathrm{d}\\omega=\\frac{\\omega_c}{\\pi}\\mathrm{Sa}\\!\\left[\\omega_c\\left(n-\\frac{N-1}{2}\\right)\\right]$$\n其中 $\\mathrm{Sa}(x)=\\dfrac{\\sin x}{x}$。\n\n截止频率一般取通带、阻带的中点：$\\omega_c=\\dfrac{\\omega_p+\\omega_s}{2}$。"),
  card('dsp-fir-design-08', "窗函数法的设计思想", "- 从理想频率响应 $H_d(e^{j\\omega})$ 出发，用 IDTFT 求出无限长、非因果的 $h_d(n)$；\n- 用有限长窗 $w(n)$ 截断并移位，得到因果、有限长的单位冲激响应：$h(n)=h_d(n)w_N(n)$；\n- 这样得到的 $H(e^{j\\omega})$ 只是对理想 $H_d(e^{j\\omega})$ 的逼近。\n- 窗函数法是对理想频率响应的时域逼近；频率抽样法是对理想频率响应的频域逼近。"),
  card('dsp-fir-design-09', "加窗对滤波器频率响应的影响", "- 时域相乘对应频域周期卷积：\n$$H(e^{j\\omega})=\\frac{1}{2\\pi}H_d(e^{j\\omega})\\otimes W(e^{j\\omega})$$\n- 相位函数与 $H_d(e^{j\\omega})$ 相同，仍为 $\\beta-\\omega\\dfrac{N-1}{2}$。\n- 幅度函数为\n$$H(\\omega)=\\frac{1}{2\\pi}\\int_{-\\pi}^{\\pi}H_d(\\theta)W(\\omega-\\theta)\\,\\mathrm{d}\\theta$$\n- 加窗后：在 $\\omega_c$ 两侧形成以 $\\omega_c$ 为中心的过渡带；以矩形窗为例，$\\omega_c\\pm\\dfrac{2\\pi}{N}$ 处出现正负肩峰，肩峰间宽度等于窗谱主瓣宽 $\\dfrac{4\\pi}{N}$；通带、阻带出现波纹。"),
  card('dsp-fir-design-10', "矩形窗截断的 Gibbs 效应", "- 肩峰位于 $\\omega_c\\pm\\dfrac{2\\pi}{N}$，正负肩峰之间的宽度等于主瓣宽 $\\dfrac{4\\pi}{N}$，大于真正的过渡带宽 $\\Delta\\omega=\\dfrac{1.8\\pi}{N}$（矩形窗查表值）。\n- 增大 $N$：主瓣变窄 ⇒ 肩峰宽度、过渡带宽度减小，起伏振荡变密；但最大肩峰值不随 $N$ 改变，恒为 $8.95\\%$。\n- 故 $\\delta_p=\\delta_s\\approx8.95\\%$，阻带最小衰减恒为 $\\alpha_s=-20\\lg(8.95\\%)\\approx21\\mathrm{dB}$。这种最大肩峰不随 $N$ 减小而改变的现象称为 Gibbs 效应，由矩形窗的突变截断造成。\n- 波纹的幅度取决于窗谱旁瓣的相对幅度，波纹的多少取决于窗谱旁瓣的多少。"),
  card('dsp-fir-design-11', "窗函数设计法的窗型与点数选择", "- 先由阻带最小衰减 $\\alpha_s$ 确定窗函数的形状；再由过渡带宽 $\\Delta\\omega$ 的要求确定窗点数 $N$。\n- 相同 $N$ 下，时域波形越平缓的窗：主瓣包含的能量越多、旁瓣包含的能量越少。\n- 旁瓣能量少 ⇒ 通带、阻带波纹 $\\delta_p=\\delta_s$ 小 ⇒ $\\alpha_s$ 大；\n- 主瓣能量多 ⇒ 主瓣宽度宽 ⇒ 过渡带 $\\Delta\\omega$ 宽。\n- 结论：采用不同窗使通带、阻带波纹变小，是以加宽过渡带为代价的。"),
  card('dsp-fir-design-12', "凯泽窗的定义与特点", "- 表达式：\n$$w(n)=\\frac{I_0\\left(\\beta\\sqrt{1-\\left(1-\\frac{2n}{N-1}\\right)^2}\\right)}{I_0(\\beta)}R_N(n)$$\n其中 $I_0(\\cdot)$ 是第一类修正零阶贝塞尔函数，$\\beta$ 是形状参数。\n- 优点：可以同时调整主瓣宽度和旁瓣衰减（这是其它五种窗不具备的）。\n- $\\beta$ 越大：窗的时域波形越窄，窗谱的主瓣宽度增加且旁瓣衰减越大。"),
  card('dsp-fir-design-13', "凯泽窗的参数计算", "给定过渡带宽 $\\Delta\\omega$ 和 $A_s=\\alpha_s=-20\\lg\\delta_s$，可由近似公式计算 $N$ 与 $\\beta$：\n$$N=\\frac{A_s-7.95}{2.286\\Delta\\omega}.$$\n$$\\beta=\\begin{cases}0.1102(A_s-8.7), & A_s\\ge50\\mathrm{dB}\\\\ 0.5842(A_s-21)^{0.4}+0.07886(A_s-21), & 21\\mathrm{dB}<A_s<50\\mathrm{dB}\\\\ 0, & A_s\\le21\\mathrm{dB}\\end{cases}$$\n实际设计时对 $N$ 向上取整，并按所选线性相位类型调整 $N$ 的奇偶；也可直接查 $\\beta$ 与指标的对应表。"),
  card('dsp-fir-design-14', "窗函数法设计线性相位 FIR 的步骤", "① 构建理想线性相位滤波器 $H_d(e^{j\\omega})$：\n- (a) 由滤波器类型（LP、HP、BP、BS）确定采用哪类线性相位，从而确定 $N$ 的奇偶和相位函数 $\\theta_d(\\omega)$；\n- (b) 由设计指标确定幅度函数 $H_d(\\omega)$，得 $H_d(e^{j\\omega})=H_d(\\omega)e^{j\\theta_d(\\omega)}$；\n- (c) 求 $h_d(n)=\\dfrac{1}{2\\pi}\\int_{-\\pi}^{\\pi}H_d(\\omega)e^{j\\theta_d(\\omega)}e^{j\\omega n}\\,\\mathrm{d}\\omega$。\n\n② 加窗：先由 $\\alpha_s$ 确定窗函数形状，再由过渡带 $\\Delta\\omega$ 确定窗的点数 $N$，得 $h(n)=h_d(n)w_N(n)$。\n\n③ 检验：计算 $H(e^{j\\omega})=\\mathrm{DTFT}\\{h(n)\\}$，看是否满足指标要求；不满足则改变窗形状或 $N$ 重新设计。\n\n> ①与②相互独立，顺序可互换（有的书先②后①）。"),
  card('dsp-fir-design-15', "频率抽样法的基本思想", "- 对理想频率响应 $H_d(e^{j\\omega})$ 等间隔采样，并以采样值作为实际 FIR 数字滤波器频率特性的抽样值：\n$$H(k)=H_d(k)=H_d(e^{j\\omega})\\big|_{\\omega=\\frac{2\\pi}{N}k},\\quad k=0,1,\\cdots,N-1$$\n- 得到 $H(k)$ 后做 IDFT，得到单位脉冲响应：\n$$h(n)=\\mathrm{IDFT}\\{H(k)\\}=\\frac{1}{N}\\sum_{k=0}^{N-1}H(k)e^{j\\frac{2\\pi}{N}kn},\\quad n=0,1,\\cdots,N-1$$\n- 窗函数法是对理想频响的时域逼近，频率抽样法是对理想频响的频域逼近。"),
  card('dsp-fir-design-16', "频率抽样法的两个固有问题", "- ① 上述采样、IDFT 流程不能保证设计出的 $H(e^{j\\omega})$ 具有线性相位。\n- ② 由频域采样定理，$h(n)$ 是理想 $h_d(n)$ 周期延拓后的主值序列；理想滤波器的 $h_d(n)$ 无限长，时域必然发生混叠，因此 $H(e^{j\\omega})\\ne H_d(e^{j\\omega})$，二者只在抽样点上相等。\n- 对应的改进：对 $H(k)$ 施加线性相位约束；在间断点附近加过渡采样点改善阻带衰减。"),
  card('dsp-fir-design-17', "频率抽样法的线性相位约束", "- 若理想频率响应 $H_d(e^{j\\omega})$ 是线性相位的，则由它做频率采样设计出的 $H(e^{j\\omega})$ 也一定是线性相位的。\n- 记 $H_d(e^{j\\omega})=H_d(\\omega)e^{j\\theta_d(\\omega)}$，则\n$$H(k)=H_d\\!\\left(\\frac{2\\pi k}{N}\\right)e^{j\\theta_d\\left(\\frac{2\\pi k}{N}\\right)}=H_ke^{j\\theta_k},\\quad k=0,1,\\cdots,N-1.$$\n四类线性相位 FIR 的 $H(k)$ 约束（表中关系对 $k=1,\\dots,N-1$ 成立）：\n- I 型（$h$ 偶对称、$N$ 奇）：$H_k=H_{N-k}$，$\\theta_k=-\\dfrac{2\\pi}{N}k\\cdot\\dfrac{N-1}{2}$；\n- II 型（$h$ 偶对称、$N$ 偶）：$H_k=-H_{N-k}$，$\\theta_k=-\\dfrac{2\\pi}{N}k\\cdot\\dfrac{N-1}{2}$；\n- III 型（$h$ 奇对称、$N$ 奇）：$H_k=-H_{N-k}$，$\\theta_k=\\dfrac{\\pi}{2}-\\dfrac{2\\pi}{N}k\\cdot\\dfrac{N-1}{2}$；\n- IV 型（$h$ 奇对称、$N$ 偶）：$H_k=H_{N-k}$，$\\theta_k=\\dfrac{\\pi}{2}-\\dfrac{2\\pi}{N}k\\cdot\\dfrac{N-1}{2}$。\n> 端点 $k=0$（以及 II、IV 型的 $k=N/2$）需按幅度函数在 $\\omega=0,\\pi$ 处的值单独确定：II 型的 $H_0$ 可非零，III、IV 型有 $H_0=0$。"),
  card('dsp-fir-design-18', "频率抽样法的逼近误差", "- 通带和阻带都存在振荡波纹误差，间断点附近振荡幅度最大，使阻带衰减减小。\n- 阻带最小衰减约 $20\\,\\mathrm{dB}$，性能仅与矩形窗函数法的结果大致相当，不能满足大多数实际场景的需要。\n- 增大 $N$ 可使过渡带变窄，但对通带最大衰减和阻带最小衰减无明显改善，反而增加阶数、运算量和成本。"),
  card('dsp-fir-design-19', "频率抽样法的过渡采样点", "- 改进：在频响间断点附近区间内插一个或几个过渡采样点，使不连续点变成缓慢过渡带；阻带中相邻内插函数的旁瓣正负对消，从而明显增大阻带衰减。\n- 过渡带采样点数 $m$ 与阻带最小衰减 $A_s=\\alpha_s$ 的经验数据：$m=0$：$16\\sim20\\,\\mathrm{dB}$；$m=1$：$40\\sim54\\,\\mathrm{dB}$；$m=2$：$60\\sim75\\,\\mathrm{dB}$；$m=3$：$80\\sim95\\,\\mathrm{dB}$。一般情况下最多取 $m=3$ 已足够。\n- 过渡带宽变为 $\\dfrac{2\\pi}{N}(m+1)$，故要求 $N\\ge\\dfrac{2\\pi}{\\Delta\\omega}(m+1)$。"),
  card('dsp-fir-design-20', "频率抽样法的设计步骤", "1. 根据阻带最小衰减 $\\alpha_s$（dB），查表确定过渡带抽样点数 $m$；\n2. 由过渡带宽 $\\Delta\\omega$ 确定滤波器长度 $N\\ge\\dfrac{2\\pi}{\\Delta\\omega}(m+1)$；\n3. 构造希望逼近的理想频率响应 $H_d(e^{j\\omega})=H_d(\\omega)e^{j\\theta_d(\\omega)}$，$H_d(\\omega)$ 是幅度函数，需满足线性相位的对称性要求；相位取 $\\theta_d(\\omega)=-\\dfrac{N-1}{2}\\omega$ 或 $-\\dfrac{N-1}{2}\\omega+\\dfrac{\\pi}{2}$；\n4. 取样 $H(k)=H_d\\!\\left(\\dfrac{2\\pi k}{N}\\right)e^{j\\theta_d\\left(\\frac{2\\pi k}{N}\\right)}$，并加入过渡带采样点（经验值、累试法或优化算法确定）；\n5. 对 $H(k)$ 做 $N$ 点 IDFT 得实际设计的单位冲激响应 $h(n)$；\n6. 检验设计结果：阻带最小衰减不达标则改变过渡带采样值；边界频率不达标则微调 $H_d(\\omega)$ 的边界频率。"),
  card('dsp-fir-design-21', "频率抽样法的优缺点", "优点：设计简单方便，尤其适用于分段常数的滤波器设计（常用滤波器，特别是窄带滤波器）。\n\n缺点：\n- 滤波器边界频率不易控制；\n- 可以控制阻带衰减，但通带波纹不易控制，且不能分别控制通带、阻带波纹（衰减）；\n- 与窗函数法一样，通带、阻带中靠近过渡带处的肩峰波纹较大，离跳变边界越远波纹越小，指标有富裕、资源浪费；增设过渡带抽样值只能使肩峰减小一些，仍不能使 $H(e^{j\\omega})$ 的误差在通带、阻带中有均匀起伏。\n- 由此需要引出通带、阻带等波纹的最佳设计方法。"),
];

const dsp_structure_cards: ReciteCardContent[] = [
  card('dsp-structure-01', "IIR 滤波器的结构类型", "IIR 有直接型（分直接 I 型和直接 II 型，后者又称典范型，通常所说的直接型即直接 II 型）、级联型、并联型三种结构。\n\n此外，利用流图的转置，可以画出以上所有结构的转置结构。"),
  card('dsp-structure-02', "IIR 直接 I 型与直接 II 型的区别", "- 直接 I 型：把 $H(z)=\\dfrac{\\sum_kb_kz^{-k}}{1+\\sum_ka_kz^{-k}}$ 分解为零点部分与极点部分串联，需要两条延迟链，$N$ 阶滤波器需 $2N$ 个延迟单元。\n- 直接 II 型：交换零、极点部分的次序并共用一条延迟链，$N$ 阶只需 $N$ 个延迟单元，这是 $N$ 阶滤波器所需的最少延迟单元，故又称典范型。\n- 通常所说的“直接型”默认指直接 II 型。"),
  card('dsp-structure-03', "IIR 级联型结构的特点", "- 将 $H(z)$ 分解为若干一阶、二阶子系统的乘积：$H(z)=H_1(z)H_2(z)\\cdots H_k(z)$，级联实现。\n- 相较于直接型，每一个子网络独立决定各自的零、极点，故级联型调节零极点直观方便，从而便于调节频率响应。"),
  card('dsp-structure-04', "IIR 并联型结构的特点", "- 将 $H(z)$ 展开为部分分式之和：$H(z)=\\sum_iH_i(z)$，并联实现。\n- 每个网络独立决定一部分极点，故调整极点很方便，但调整零点不如级联型方便。\n- 每个网络并联，故运算误差互不影响（直接型和级联型中有误差积累）；并且各网络可同时对输入运算，速度比直接型、级联型更快。"),
  card('dsp-structure-05', "滤波器结构的转置", "- 转置方法：把流图中所有支路的方向反转、输入与输出交换（各支路传输值不变），所得流图的系统函数与原结构相同。\n- 直接型、级联型、并联型以及 FIR 的各种结构都有对应的转置结构。\n- 画图时注意输入在左、输出在右的常规（书中为便于观察，有时把转置结构画成输入在右、输出在左）。"),
  card('dsp-structure-06', "FIR 的直接型与级联型结构", "- 直接型（卷积型）：$H(z)=\\sum_{n=0}^{M}h(n)z^{-n}$；$M$ 阶需要 $M$ 个延迟单元、$M+1$ 个乘法器、$M$ 个加法器。\n- 级联型：把 $H(z)$ 分解为若干子系统相乘，再级联实现。\n- 优缺点：级联型方便控制零点，但乘法次数更多，阶次高时分解也不易；实际中直接型应用更普遍。"),
  card('dsp-structure-07', "线性相位 FIR 的线性相位结构", "利用对称性 $h(n)=\\pm h(N-1-n)$ 合并乘法：\n- $N$ 为奇数：\n$$H(z)=\\sum_{n=0}^{\\frac{N-1}{2}-1}h(n)\\left[z^{-n}\\pm z^{-(N-1-n)}\\right]+h\\!\\left(\\frac{N-1}{2}\\right)z^{-\\frac{N-1}{2}}$$\n- $N$ 为偶数：\n$$H(z)=\\sum_{n=0}^{\\frac{N}{2}-1}h(n)\\left[z^{-n}\\pm z^{-(N-1-n)}\\right]$$\n\n$h(n)$ 偶对称时 $\\pm$ 取 $+1$，奇对称时取 $-1$；$h(n)$ 奇对称且 $N$ 为奇数时 $h\\!\\left(\\dfrac{N-1}{2}\\right)=0$，在该处断开。\n\n与直接型相比，这种结构可节省约一半（$M/2$）的乘法单元。"),
  card('dsp-structure-08', "线性相位结构的运算量", "按 $h(n)$ 的对称性合并对称项后（偶对称取和、奇对称取差）：\n- 偶对称、$N$ 为奇数：乘法器 $\\frac{N+1}{2}$，加法器 $N-1$。\n- 偶对称、$N$ 为偶数：乘法器 $\\frac{N}{2}$，加法器 $N-1$。\n- 奇对称、$N$ 为奇数：乘法器 $\\frac{N-1}{2}$，加法器 $N-2$。\n- 奇对称、$N$ 为偶数：乘法器 $\\frac{N}{2}$，加法器 $N-1$。\n四种线性相位结构的延时器数量均为 $N-1$。"),
];

export const DSP_RECITE_SUBJECT: ReciteSubjectContent = {
  id: 'dsp',
  name: 'DSP',
  subtitle: 'DFS / DTFT / DFT / FFT / 滤波器 · 分章背诵',
  description:
    '覆盖离散傅里叶级数、DTFT、DFT 与 FFT、频谱分析、匹配滤波器、IIR/FIR 设计与结构。按章节拆分知识点，先自问再揭晓。',
  examLabel: '801 数字信号处理 / 考研专业课',
  status: 'available',
  requiresMathInAnswers: false,
  sourceNote:
    '本模块依据公开笔记《DFS 笔记》《DTFT 笔记》《匹配滤波器 笔记》《FIR 系统和 IIR 系统 笔记》（水印：B站/微信公众号「风中醉风」）及芝麻研行《2027 芝麻 801 考研 DSP 补充讲义》整理，仅供个人背诵自测；如涉版权请联系站点邮箱删除。',
  chapters: [
    chapter(
      'dsp-dfs',
      1,
      "离散傅里叶级数（DFS）",
      "周期序列的 DFS、性质与周期卷积",
      dsp_dfs_cards
    ),
    chapter(
      'dsp-dtft-basic',
      2,
      "DTFT：定义与变换对",
      "DTFT、常见变换对与周期序列频谱",
      dsp_dtft_basic_cards
    ),
    chapter(
      'dsp-dtft-props',
      3,
      "DTFT：性质与 LTI 分析",
      "DTFT 性质、卷积定理与频率响应",
      dsp_dtft_props_cards
    ),
    chapter(
      'dsp-dft',
      4,
      "离散傅里叶变换（DFT）",
      "DFT、频域采样与圆周卷积",
      dsp_dft_cards
    ),
    chapter(
      'dsp-fft',
      5,
      "快速傅里叶变换（FFT）",
      "基-2 DIT/DIF、蝶形与运算量",
      dsp_fft_cards
    ),
    chapter(
      'dsp-spectrum',
      6,
      "用 DFT 做频谱分析",
      "混叠、泄漏、栅栏效应与参数选择",
      dsp_spectrum_cards
    ),
    chapter(
      'dsp-matched',
      7,
      "匹配滤波器",
      "最大信噪比、自相关输出与延时检测",
      dsp_matched_cards
    ),
    chapter(
      'dsp-filter-basics',
      8,
      "数字滤波器基础",
      "FIR/IIR、递归结构、稳定性与资源",
      dsp_filter_basics_cards
    ),
    chapter(
      'dsp-iir-design',
      9,
      "IIR 数字滤波器设计",
      "脉冲响应不变法与双线性变换",
      dsp_iir_design_cards
    ),
    chapter(
      'dsp-fir-design',
      10,
      "FIR 数字滤波器设计",
      "线性相位、窗函数法与频率抽样法",
      dsp_fir_design_cards
    ),
    chapter(
      'dsp-structure',
      11,
      "数字滤波器结构",
      "直接型、级联/并联、转置与线性相位结构",
      dsp_structure_cards
    ),
  ],
};
