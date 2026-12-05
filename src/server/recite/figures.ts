import type { ReciteFigure } from '../../shared/recite.js';

/**
 * Card illustrations, keyed by card id.
 *
 * Sources: the user-supplied 信号与系统、生物电子学 and DSP PDFs. Most
 * bioelectronics figures are cropped directly from the handout; the DSP
 * plots were redrawn when the source was a handwritten/rotated scan.
 * Assets live under `public/recite/` and are served by the static route.
 */
export const RECITE_FIGURES: Record<string, ReciteFigure[]> = {
  "bio-bio-09": [
    {
      src: "/recite/bio/bio-bio-09-58.webp",
      alt: "酶膜、透气膜与铂阴极的耗氧检测结构",
      caption: "图 58：酶膜、透气膜与铂阴极的耗氧检测",
    },
  ],
  "bio-bio-10": [
    {
      src: "/recite/bio/bio-bio-10-59.webp",
      alt: "三代电流型酶电极换能机理",
      caption: "图 59：三代电流型酶电极",
    },
  ],
  "bio-bio-11": [
    {
      src: "/recite/bio/bio-bio-11-59.webp",
      alt: "三代电流型酶电极对比，重点看 (c) 第三代直接电子转移",
      caption: "图 59(c)：第三代酶电极由酶活性中心与电极直接交换电子",
    },
  ],
  "bio-bio-16": [
    {
      src: "/recite/bio/bio-bio-16-60.webp",
      alt: "免疫传感器夹心法与竞争法",
      caption: "图 60：夹心法与竞争法",
    },
  ],
  "bio-capacitive-02": [
    {
      src: "/recite/bio/bio-capacitive-02-13.webp",
      alt: "平行板电容器的电场与极板结构",
      caption: "图 13：平板电容器",
    },
  ],
  "bio-capacitive-04": [
    {
      src: "/recite/bio/bio-capacitive-04-14.webp",
      alt: "单极式变极距型电容传感器结构",
      caption: "图 14：单极式变极距型电容传感器",
    },
  ],
  "bio-capacitive-06": [
    {
      src: "/recite/bio/bio-capacitive-06-15.webp",
      alt: "差动式变极距电容传感器结构",
      caption: "图 15：差动式变极距型电容传感器",
    },
  ],
  "bio-capacitive-08": [
    {
      src: "/recite/bio/bio-capacitive-08-16.webp",
      alt: "变面积型电容传感器线位移结构",
      caption: "图 16：变面积型电容传感器（线位移式）",
    },
    {
      src: "/recite/bio/bio-capacitive-08-17.webp",
      alt: "变面积型电容传感器角位移结构",
      caption: "图 17：变面积型电容传感器（角位移式）",
    },
  ],
  "bio-capacitive-10": [
    {
      src: "/recite/bio/bio-capacitive-10-18.webp",
      alt: "电容式传感器含寄生参数的等效电路",
      caption: "图 18：电容传感器的等效电路",
    },
  ],
  "bio-capacitive-12": [
    {
      src: "/recite/bio/bio-capacitive-12-19.webp",
      alt: "差动电容接入交流电桥的节点与输出",
      caption: "图 19：差动电容交流电桥",
    },
  ],
  "bio-capacitive-14": [
    {
      src: "/recite/bio/bio-capacitive-14-20.webp",
      alt: "电容式心音传感器结构",
      caption: "图 20：电容式心音传感器",
    },
  ],
  "bio-chem-basic-05": [
    {
      src: "/recite/bio/bio-chem-basic-05-conductivity-bridge.webp",
      alt: "电导池接入交流电桥（原书该图未编号）",
      caption: "电导池交流电桥（原书未编号；图中 C、R1、R2、R3、E、Va、Zx）",
    },
  ],
  "bio-chem-basic-06": [
    {
      src: "/recite/bio/bio-chem-basic-06-46.webp",
      alt: "铜锌原电池结构与电子流向",
      caption: "图 46：铜锌原电池",
    },
  ],
  "bio-detection-04": [
    {
      src: "/recite/bio/bio-detection-04-4.webp",
      alt: "闭环检测系统的反馈结构",
      caption: "图 4：闭环检测系统",
    },
  ],
  "bio-dynamic-07": [
    {
      src: "/recite/bio/bio-dynamic-07-1.webp",
      alt: "RC 低通电路及输入输出关系",
      caption: "图 1：一阶 RC 低通电路",
    },
  ],
  "bio-dynamic-09": [
    {
      src: "/recite/bio/bio-dynamic-09-2.webp",
      alt: "弹簧、质量块与阻尼器组成的机械二阶系统",
      caption: "图 2：弹簧-质量-阻尼二阶模型",
    },
  ],
  "bio-dynamic-25": [
    {
      src: "/recite/bio/bio-dynamic-25-3.webp",
      alt: "欠阻尼二阶系统单位阶跃响应：最大过冲量 M1 与稳态值 K",
      caption: "图 3：欠阻尼阶跃响应的过冲量 M1 与稳态值 K",
    },
  ],
  "bio-flow-03": [
    {
      src: "/recite/bio/bio-flow-03-38.webp",
      alt: "压电式超声流量计时差法结构",
      caption: "图 38：双探头交替收发的时差法流量计",
    },
  ],
  "bio-flow-04": [
    {
      src: "/recite/bio/bio-flow-04-39.webp",
      alt: "磁电感应式传感器结构",
      caption: "图 39：磁电感应式传感器（线圈直线运动与转动）",
    },
  ],
  "bio-flow-06": [
    {
      src: "/recite/bio/bio-flow-06-40.webp",
      alt: "电磁流量计磁场、流速与电极方向",
      caption: "图 40：电磁血流量测量的磁场、流向与电极方向",
    },
  ],
  "bio-flow-11": [
    {
      src: "/recite/bio/bio-flow-11-41.webp",
      alt: "电磁流量计三种励磁波形与采样时段",
      caption: "图 41：三种励磁波形与采样时段",
    },
  ],
  "bio-gas-01": [
    {
      src: "/recite/bio/bio-gas-01-51.webp",
      alt: "氟离子选择性电极结构",
      caption: "图 51：氟离子选择性电极",
    },
  ],
  "bio-gas-02": [
    {
      src: "/recite/bio/bio-gas-02-52.webp",
      alt: "钙离子选择性电极结构",
      caption: "图 52：钙离子选择性电极",
    },
  ],
  "bio-gas-06": [
    {
      src: "/recite/bio/bio-gas-06-53.webp",
      alt: "CO2 气敏电极结构",
      caption: "图 53：二氧化碳电极",
    },
  ],
  "bio-gas-09": [
    {
      src: "/recite/bio/bio-gas-09-54.webp",
      alt: "可逆循环伏安曲线",
      caption: "图 54：可逆循环伏安曲线",
    },
  ],
  "bio-gas-10": [
    {
      src: "/recite/bio/bio-gas-10-55.webp",
      alt: "Clark 氧电极结构",
      caption: "图 55：Clark 氧电极结构",
    },
  ],
  "bio-gas-12": [
    {
      src: "/recite/bio/bio-gas-12-56.webp",
      alt: "血气分析仪测量通道与控制结构",
      caption: "图 56：血气分析仪的测量通道与控制结构",
    },
  ],
  "bio-gas-15": [
    {
      src: "/recite/bio/bio-gas-15-57.webp",
      alt: "FET 与 ISFET 结构比较",
      caption: "图 57：FET 与 ISFET 结构比较",
    },
  ],
  "bio-inductive-05": [
    {
      src: "/recite/bio/bio-inductive-05-21.webp",
      alt: "变气隙式自感传感器铁芯、线圈与衔铁",
      caption: "图 21：变气隙式自感传感器结构",
    },
  ],
  "bio-inductive-10": [
    {
      src: "/recite/bio/bio-inductive-10-22.webp",
      alt: "差动变气隙式自感传感器结构",
      caption: "图 22：差动变气隙式自感传感器",
    },
  ],
  "bio-inductive-13": [
    {
      src: "/recite/bio/bio-inductive-13-23.webp",
      alt: "自感传感器实际等效电路",
      caption: "图 23：自感传感器的实际等效电路",
    },
  ],
  "bio-inductive-14": [
    {
      src: "/recite/bio/bio-inductive-14-24.webp",
      alt: "差动自感传感器交流电桥",
      caption: "图 24：差动自感交流电桥",
    },
  ],
  "bio-inductive-17": [
    {
      src: "/recite/bio/bio-inductive-17-25.webp",
      alt: "变压器式交流电桥的节点和桥臂",
      caption: "图 25：变压器式交流电桥原节点",
    },
  ],
  "bio-inductive-19": [
    {
      src: "/recite/bio/bio-inductive-19-26.webp",
      alt: "螺线管型差动变压器结构",
      caption: "图 26：螺线管型差动变压器结构（1–4 为线圈/衔铁等结构编号）",
    },
  ],
  "bio-inductive-20": [
    {
      src: "/recite/bio/bio-inductive-20-27.webp",
      alt: "差动变压器等效电路",
      caption: "图 27：差动变压器等效电路",
    },
  ],
  "bio-inductive-22": [
    {
      src: "/recite/bio/bio-inductive-22-28.webp",
      alt: "差动变压器输出特性及零点残存电压",
      caption: "图 28：差动变压器输出特性",
    },
  ],
  "bio-inductive-26": [
    {
      src: "/recite/bio/bio-inductive-26-29.webp",
      alt: "差动电感式血压传感器结构",
      caption: "图 29：差动电感式血压传感器",
    },
  ],
  "bio-ion-05": [
    {
      src: "/recite/bio/bio-ion-05-47.webp",
      alt: "离子选择性电极构造",
      caption: "图 47：离子选择性电极的构造",
    },
  ],
  "bio-ion-08": [
    {
      src: "/recite/bio/bio-ion-08-48.webp",
      alt: "ISE 对数响应曲线与检出限",
      caption: "图 48：ISE 响应曲线（A–E 段分别对应低活度非线性、检出限、线性段与高活度偏离）",
    },
  ],
  "bio-ion-11": [
    {
      src: "/recite/bio/bio-ion-11-49.webp",
      alt: "三电极体系及电压电流回路",
      caption: "图 49：三电极体系及电压、电流回路",
    },
  ],
  "bio-ion-12": [
    {
      src: "/recite/bio/bio-ion-12-50.webp",
      alt: "pH 玻璃电极与敏感膜水化层",
      caption: "图 50：pH 玻璃电极及敏感膜水化层",
    },
  ],
  "bio-piezoelectric-03": [
    {
      src: "/recite/bio/bio-piezoelectric-03-30.webp",
      alt: "石英晶体晶轴与坐标系",
      caption: "图 30：石英晶体与坐标轴",
    },
  ],
  "bio-piezoelectric-04": [
    {
      src: "/recite/bio/bio-piezoelectric-04-31.webp",
      alt: "石英晶片尺寸与取电方向",
      caption: "图 31：石英晶片的尺寸与取电方向",
    },
  ],
  "bio-piezoelectric-08": [
    {
      src: "/recite/bio/bio-piezoelectric-08-32.webp",
      alt: "压电陶瓷横向受压时产生的电荷极性",
      caption: "图 32：压电陶瓷横向受压时的电荷极性",
    },
  ],
  "bio-piezoelectric-10": [
    {
      src: "/recite/bio/bio-piezoelectric-10-33.webp",
      alt: "压电元件的电荷源与电压源等效电路",
      caption: "图 33：压电元件的电荷源与电压源等效电路",
    },
    {
      src: "/recite/bio/bio-piezoelectric-10-34.webp",
      alt: "压电传感器完整等效电路（计入 Ra、Cc、Ri、Ci）",
      caption: "图 34：计入绝缘电阻、电缆与放大器输入参数的等效电路",
    },
  ],
  "bio-piezoelectric-11": [
    {
      src: "/recite/bio/bio-piezoelectric-11-35.svg",
      alt: "压电元件漏电电阻与总电容并联模型",
      caption: "图 35：漏电电阻与总电容",
    },
  ],
  "bio-piezoelectric-13": [
    {
      src: "/recite/bio/bio-piezoelectric-13-36.webp",
      alt: "电压放大器输入等效电路",
      caption: "图 36：电压放大器及其输入等效电路",
    },
  ],
  "bio-piezoelectric-15": [
    {
      src: "/recite/bio/bio-piezoelectric-15-37.webp",
      alt: "电荷放大器电路",
      caption: "图 37：电荷放大器",
    },
  ],
  "bio-resistive-03": [
    {
      src: "/recite/bio/bio-resistive-03-5.webp",
      alt: "电位器式传感器的直线位移与角位移结构",
      caption: "图 5：直线位移型与角位移型电位器",
    },
  ],
  "bio-resistive-04": [
    {
      src: "/recite/bio/bio-resistive-04-6.webp",
      alt: "金属丝受拉后长度与截面积变化",
      caption: "图 6：金属丝受拉后的尺寸变化",
    },
  ],
  "bio-resistive-23": [
    {
      src: "/recite/bio/bio-resistive-23-7.webp",
      alt: "直流电桥四个桥臂、输入电源和输出端节点",
      caption: "图 7：直流电桥的原节点及输出极性",
    },
  ],
  "bio-resistive-24": [
    {
      src: "/recite/bio/bio-resistive-24-8.webp",
      alt: "血压测量中液体耦合导管与集中参数等效电路",
      caption: "图 8：液体耦合导管及其等效电路",
    },
    {
      src: "/recite/bio/bio-resistive-24-9.webp",
      alt: "三种阻尼状态下动脉血压波形对比",
      caption: "图 9：正常、欠阻尼及过阻尼血压波形",
    },
    {
      src: "/recite/bio/bio-resistive-24-10.webp",
      alt: "血管截面积与流速的连续性关系",
      caption: "图 10：不可压缩流体的连续性关系",
    },
    {
      src: "/recite/bio/bio-resistive-24-11.webp",
      alt: "导管开口方向与静压测量关系",
      caption: "图 11：导管开口方向对静压测量的影响",
    },
    {
      src: "/recite/bio/bio-resistive-24-12.webp",
      alt: "半导体压阻式脉搏传感器结构",
      caption: "图 12：压阻式脉搏传感器",
    },
  ],
  "bio-temperature-02": [
    {
      src: "/recite/bio/bio-temperature-02-42.webp",
      alt: "热电偶的工作端（热端）与参比端（冷端）结构",
      caption: "图 42：热电偶的工作端与冷端",
    },
  ],
  "bio-temperature-08": [
    {
      src: "/recite/bio/bio-temperature-08-43.webp",
      alt: "热电偶冷端电桥补偿电路",
      caption: "图 43：电桥冷端补偿电路",
    },
  ],
  "bio-temperature-13": [
    {
      src: "/recite/bio/bio-temperature-13-44.webp",
      alt: "热敏电阻线性化并联补偿电路",
      caption: "图 44：并联补偿电路",
    },
    {
      src: "/recite/bio/bio-temperature-13-45.webp",
      alt: "NTC 热敏电阻与固定电阻串联的线性化补偿电路",
      caption: "图 45：串联补偿电路（Rx 与 Rt 串联，恒压源 E 供电）",
    },
  ],
  "dsp-dfs-05": [
    {
      src: "/recite/dsp/dsp-dfs-real-symmetry.webp",
      alt: "实序列 DFS 的幅度谱（偶对称）与相位谱（奇对称）",
      caption: "实序列 DFS 的幅度/相位对称性",
    },
  ],
  "dsp-dfs-06": [
    {
      src: "/recite/dsp/dsp-dfs-periodic-conv-case1.webp",
      alt: "周期卷积情况一：不做周期延拓、不发生混叠时的时域卷积结果",
      caption: "周期卷积（情况一：无叠加）",
    },
    {
      src: "/recite/dsp/dsp-dfs-periodic-conv-case2.webp",
      alt: "周期卷积情况二：以周期 N 延拓后发生混叠、重叠部分相加",
      caption: "周期卷积（情况二：发生叠加）",
    },
  ],
  "dsp-dfs-11": [
    {
      src: "/recite/dsp/dsp-dfs-11-periodic-rect.svg",
      alt: "周期矩形脉冲序列及其 DFS 系数幅度谱；图中时域取 0≤n≤N1 形式，幅度谱与对称脉冲相同",
      caption: "周期矩形脉冲及其 DFS 系数（|X[k]| 与对称脉冲相同）",
    },
  ],
  "dsp-dft-02": [
    {
      src: "/recite/dsp/dsp-dft-relation-circle.webp",
      alt: "单位圆上 N 等分点及 DTFT 以 2π/N 间隔抽样得到 X[k]",
      caption: "DFT 是 DTFT/单位圆上的 N 点等间隔抽样",
    },
  ],
  "dsp-dft-05": [
    {
      src: "/recite/dsp/dsp-dft-freq-sampling-four-domain.webp",
      alt: "L 点序列的 DTFT、频域 N 点采样、DFS 与 DFT 的对应关系",
      caption: "频域采样定理：N≥L 可无失真恢复；N<L 时域混叠",
    },
  ],
  "dsp-dft-09": [
    {
      src: "/recite/dsp/dsp-dft-linear-conv-block.webp",
      alt: "用 N 点 DFT 计算线性卷积的补零、相乘、IDFT 流程",
      caption: "DFT 计算线性卷积：N≥L+M−1",
    },
  ],
  "dsp-dtft-basic-02": [
    {
      src: "/recite/dsp/dsp-dtft-basic-02-periodicity.svg",
      alt: "DTFT 频谱以 2π 为周期重复，主值区间为 [−π,π]",
      caption: "DTFT 周期性的频谱图",
    },
  ],
  "dsp-dtft-basic-11": [
    {
      src: "/recite/dsp/dsp-dtft-basic-11-cos-sin.svg",
      alt: "余弦、正弦序列的 DTFT 冲激对",
      caption: "余弦与正弦序列的频域冲激",
    },
  ],
  "dsp-dtft-basic-16": [
    {
      src: "/recite/dsp/dsp-dtft-basic-16-rect-seq.svg",
      alt: "矩形序列及其 Dirichlet 核频谱",
      caption: "矩形序列的时域波形与频谱",
    },
  ],
  "dsp-dtft-basic-17": [
    {
      src: "/recite/dsp/dsp-dtft-basic-17-ideal-lowpass.svg",
      alt: "理想低通滤波器的周期矩形频谱与 sinc 型单位冲激响应",
      caption: "理想低通频率响应及 h[n]",
    },
  ],
  "dsp-dtft-basic-18": [
    {
      src: "/recite/dsp/dsp-dtft-periodic-line-spectrum.webp",
      alt: "周期序列的 DTFT：间隔 2π/N、强度 2πa_k 的冲激串，并以 2π 重复",
      caption: "周期序列的 DTFT 冲激串谱",
    },
  ],
  "dsp-dtft-basic-20": [
    {
      src: "/recite/dsp/dsp-dtft-periodic-impulse-train.webp",
      alt: "周期冲激串 δ_N(n) 的时域波形",
      caption: "周期冲激串的时域波形",
    },
  ],
  "dsp-dtft-basic-21": [
    {
      src: "/recite/dsp/dsp-dtft-basic-21-triangle.svg",
      alt: "三角谱的周期性延拓",
      caption: "周期三角谱示意图",
    },
  ],
  "dsp-dtft-props-03": [
    {
      src: "/recite/dsp/dsp-dtft-props-03-modulation.svg",
      alt: "调制不产生混叠时，两频谱副本不重叠",
      caption: "调制后频谱副本不重叠的条件",
    },
  ],
  "dsp-dtft-props-07": [
    {
      src: "/recite/dsp/dsp-dtft-time-expansion-demo.webp",
      alt: "时域插零扩展与频域压缩的对照示意",
      caption: "时域扩展（插零）与频谱压缩",
    },
  ],
  "dsp-dtft-props-10": [
    {
      src: "/recite/dsp/dsp-dtft-multiplication-property.webp",
      alt: "两个矩形谱的周期卷积得到梯形谱，再乘 1/(2π) 并以 2π 延拓",
      caption: "相乘性质：频域周期卷积与 1/(2π) 加权",
    },
  ],
  "dsp-fft-01": [
    {
      src: "/recite/dsp/dsp-fft-dit-flow-N8.webp",
      alt: "N=8 基-2 DIT FFT 的完整蝶形流图：倒位序输入、自然序输出",
      caption: "N=8 按时域抽选的基-2 FFT 流图",
    },
  ],
  "dsp-fft-02": [
    {
      src: "/recite/dsp/dsp-fft-02-dit-butterfly.svg",
      alt: "基-2 DIT 蝶形运算的输入输出关系",
      caption: "DIT 蝶形运算流图",
    },
  ],
  "dsp-fft-04": [
    {
      src: "/recite/dsp/dsp-fft-dit-flow-N8.webp",
      alt: "N=8 基-2 DIT FFT 流图：输入为倒位序，输出为自然序",
      caption: "N=8 DIT FFT 流图（观察倒位序输入）",
    },
  ],
  "dsp-fft-05": [
    {
      src: "/recite/dsp/dsp-fft-dif-butterfly.webp",
      alt: "DIF 蝶形单元：上支相加，下支相减后乘 W_N^n",
      caption: "按频率抽选的 DIF 蝶形运算单元",
    },
  ],
  "dsp-fir-design-03": [
    {
      src: "/recite/dsp/fir-four-types-1.webp",
      alt: "情况 1、情况 2：h[n] 偶对称，N 为奇数和偶数时的冲激响应与可实现滤波类型",
      caption: "图：偶对称线性相位 FIR（N 为奇数/偶数）",
    },
    {
      src: "/recite/dsp/fir-four-types-2.webp",
      alt: "情况 3、情况 4：h[n] 奇对称，N 为奇数和偶数时的冲激响应与可实现滤波类型",
      caption: "图：奇对称线性相位 FIR（N 为奇数/偶数）",
    },
  ],
  "dsp-fir-design-04": [
    {
      src: "/recite/dsp/dsp-fir-four-types-table.webp",
      alt: "四类线性相位 FIR 的对称性、相位、零点、幅度对称性与适用范围表",
      caption: "四类线性相位 FIR 的适用范围（讲义表）",
    },
  ],
  "dsp-fir-design-05": [
    {
      src: "/recite/dsp/dsp-fir-zero-distribution.webp",
      alt: "线性相位 FIR 零点的四种分布：四点成组、单位圆共轭对、实轴倒数对、±1 点",
      caption: "线性相位 FIR 零点的四种分布情况",
    },
  ],
  "dsp-fir-design-07": [
    {
      src: "/recite/dsp/dsp-fir-ideal-amplitude.webp",
      alt: "理想低通、高通、带通、带阻的幅度函数 H_d(ω) 构建示意",
      caption: "理想幅度函数 H_d(ω) 的四种基本形式（LP/HP/BP/BS）",
    },
  ],
  "dsp-fir-design-08": [
    {
      src: "/recite/dsp/fir-windowing-construction.webp",
      alt: "窗函数法：理想冲激响应与窗函数相乘得到可实现 h[n]",
      caption: "理想 h_d[n] 加窗得到 h[n]",
    },
  ],
  "dsp-fir-design-09": [
    {
      src: "/recite/dsp/dsp-windowing-full.webp",
      alt: "加窗卷积过程：H_d(θ)、W_R(θ) 及 H(ω) 的过渡带与 8.95% 过冲",
      caption: "加窗对频率响应的影响：主瓣宽度与过渡带",
    },
  ],
  "dsp-fir-design-10": [
    {
      src: "/recite/dsp/fir-gibbs-window-convolution.webp",
      alt: "矩形窗截断的 Gibbs 现象：通带/阻带波纹与过渡带",
      caption: "矩形窗截断造成的 Gibbs 现象",
    },
  ],
  "dsp-fir-design-12": [
    {
      src: "/recite/dsp/kaiser-time-curves.webp",
      alt: "Kaiser 窗形状随参数 β 变化",
      caption: "不同 β 的 Kaiser 窗时域形状",
    },
  ],
  "dsp-fir-design-13": [
    {
      src: "/recite/dsp/dsp-kaiser-beta-table.webp",
      alt: "Kaiser 窗 β 与过渡带、通带波纹、阻带最小衰减的对应表",
      caption: "Kaiser 窗 β 与指标对应表（讲义 p29）",
    },
  ],
  "dsp-fir-design-15": [
    {
      src: "/recite/dsp/dsp-fir-freq-sampling.webp",
      alt: "频率抽样法：对理想频响 H_d(e^jω) 等间隔采样，再由 IDFT 得到 h[n]，H(e^jω) 在采样点间有波纹",
      caption: "频率抽样法：对理想频响等间隔抽样",
    },
    {
      src: "/recite/dsp/dsp-fir-freq-sampling-flow.webp",
      alt: "窗函数法与频率抽样法的设计流程对比（比较检验回路）",
      caption: "窗函数法与频率抽样法的设计流程对比",
    },
  ],
  "dsp-fir-design-18": [
    {
      src: "/recite/dsp/dsp-fir-freq-sampling-error.webp",
      alt: "频率抽样法在通带、阻带产生振荡波纹，间断点附近误差最大",
      caption: "频率抽样法的逼近误差：通带/阻带波纹",
    },
  ],
  "dsp-fir-design-19": [
    {
      src: "/recite/dsp/dsp-fir-freq-sampling-table.webp",
      alt: "过渡带采样点数 m 与阻带最小衰减 As 的经验数据表",
      caption: "表 7.5：过渡带采样点数 m 与阻带最小衰减",
    },
  ],
  "dsp-iir-design-02": [
    {
      src: "/recite/dsp/dsp-iir-impulse-invariance.webp",
      alt: "脉冲响应不变法原理：数字/模拟容限图、采样与周期延拓、H_a(s) 到 H(z)",
      caption: "脉冲响应不变法的完整原理与容限转换",
    },
  ],
  "dsp-iir-design-04": [
    {
      src: "/recite/dsp/dsp-iir-design-04-aliasing.svg",
      alt: "脉冲响应不变法中模拟频谱以 Ωs 为周期叠加，可能产生混叠",
      caption: "脉冲响应不变法的频谱混叠",
    },
  ],
  "dsp-iir-design-06": [
    {
      src: "/recite/dsp/dsp-iir-design-06-bilinear.svg",
      alt: "双线性变换把 s 左半平面映射到 z 平面单位圆内",
      caption: "双线性变换的 s 平面到 z 平面映射",
    },
  ],
  "dsp-iir-design-07": [
    {
      src: "/recite/dsp/dsp-iir-bilinear-diagram.webp",
      alt: "双线性变换的非线性频率压缩：Ω=(2/T)tan(ω/2)，需预畸变",
      caption: "双线性变换的频率畸变与预畸变",
    },
  ],
  "dsp-matched-03": [
    {
      src: "/recite/dsp/dsp-matched-03-output.svg",
      alt: "匹配滤波器的输出在 t=T 出现相关峰，峰值等于信号能量",
      caption: "匹配滤波器输出与相关峰",
    },
  ],
  "dsp-matched-09": [
    {
      src: "/recite/dsp/dsp-matched-09-correlator.svg",
      alt: "匹配滤波器的相关器实现：相乘、积分、在 T 时刻采样",
      caption: "匹配滤波器的相关器结构",
    },
  ],
  "dsp-spectrum-01": [
    {
      src: "/recite/dsp/dsp-spectrum-analysis-flow.webp",
      alt: "连续信号采样、加窗截断、L 点 DFT 的谱分析流程及混叠、泄漏、栅栏效应",
      caption: "DFT 谱分析流程与三种失真来源",
    },
  ],
  "dsp-spectrum-03": [
    {
      src: "/recite/dsp/dsp-spectrum-antialias.webp",
      alt: "抗混叠低通滤波后再采样的时域与频域对照",
      caption: "加抗混叠滤波器后采样，减小混叠",
    },
  ],
  "dsp-spectrum-04": [
    {
      src: "/recite/dsp/dsp-spectrum-leakage-source.webp",
      alt: "余弦信号加矩形窗后主瓣展宽、旁瓣泄漏的幅度谱",
      caption: "加窗（截断）造成的频谱泄漏：主瓣展宽与旁瓣",
    },
  ],
  "dsp-spectrum-05": [
    {
      src: "/recite/dsp/dsp-spectrum-rect-window.webp",
      alt: "矩形窗幅度谱：主瓣宽 4π/N、第一旁瓣约 −13.46 dB",
      caption: "矩形窗频谱：主瓣 4π/N，第一旁瓣 −13.46 dB",
    },
  ],
  "dsp-spectrum-07": [
    {
      src: "/recite/dsp/dsp-spectrum-resolution-critical.webp",
      alt: "两个相近频率恰好可分辨时两主瓣刚好分开，间隔 Δω≥4π/N",
      caption: "两相近频率的可分辨临界：Δω≥4π/N",
    },
  ],
  "dsp-spectrum-08": [
    {
      src: "/recite/dsp/window-families.webp",
      alt: "矩形、三角、汉宁、汉明、布莱克曼窗的时域波形与对数幅频特性；Kaiser 窗另见 FIR 设计章节",
      caption: "五种常用窗的时域/频域比较（数值以讲义 p14 表为准；Kaiser 窗见 FIR 设计）",
    },
  ],
  "dsp-spectrum-09": [
    {
      src: "/recite/dsp/dsp-window-six-table.webp",
      alt: "六种窗函数（矩形、三角、汉宁、海明、布莱克曼、凯泽）的旁瓣、主瓣、过渡带与阻带衰减参数表",
      caption: "讲义 p14 六种窗函数基本参数比较表",
    },
  ],
  "dsp-spectrum-11": [
    {
      src: "/recite/dsp/dsp-spectrum-11-picket.svg",
      alt: "DFT 谱线未落在连续谱峰值上，形成栅栏效应",
      caption: "栅栏效应示意图",
    },
  ],
  "dsp-spectrum-12": [
    {
      src: "/recite/dsp/dsp-spectrum-parameter-flow.webp",
      alt: "谱分析参数选取流程：抗混叠 fs≥2fm、分辨率 F0=1/T0、栅栏效应靠提高 L",
      caption: "DFT 谱分析参数选取流程",
    },
  ],
  "dsp-structure-02": [
    {
      src: "/recite/dsp/dsp-iir-direct-forms.webp",
      alt: "IIR 直接 I 型与直接 II 型（典范型）结构流图，直接 II 型只需 N 个延迟",
      caption: "IIR 直接 I 型与直接 II 型结构",
    },
  ],
  "dsp-structure-03": [
    {
      src: "/recite/dsp/dsp-iir-cascade-parallel.webp",
      alt: "IIR 级联型与并联型结构流图（同一系统函数的两种实现）",
      caption: "IIR 级联型与并联型结构",
    },
  ],
  "dsp-structure-04": [
    {
      src: "/recite/dsp/dsp-iir-parallel-structure.webp",
      alt: "IIR 并联型结构：各子系统并联，独立决定极点",
      caption: "IIR 并联型结构",
    },
  ],
  "dsp-structure-05": [
    {
      src: "/recite/dsp/dsp-structure-transpose.webp",
      alt: "直接型及其转置结构：支路反向、输入输出交换",
      caption: "直接型与转置结构",
    },
  ],
  "dsp-structure-06": [
    {
      src: "/recite/dsp/dsp-fir-direct-cascade.webp",
      alt: "FIR 直接型（卷积型）与级联型结构流图及例题",
      caption: "FIR 直接型与级联型结构",
    },
  ],
  "dsp-structure-07": [
    {
      src: "/recite/dsp/dsp-fir-linear-phase-odd-lecture.webp",
      alt: "N 为奇数时线性相位 FIR 的直接型结构：对称支路合并乘法器",
      caption: "N 为奇数时的线性相位结构",
    },
    {
      src: "/recite/dsp/dsp-fir-linear-phase-even-lecture.webp",
      alt: "N 为偶数时线性相位 FIR 的直接型结构：对称支路合并乘法器",
      caption: "N 为偶数时的线性相位结构",
    },
  ],
  "ss-convolution-rectangles": [
    {
      src: "/recite/signals/ss-convolution-rectangles-1.webp",
      alt: "两个等宽矩形脉冲卷积得到三角形脉冲",
      caption: "等宽矩形脉冲的卷积：三角形",
    },
    {
      src: "/recite/signals/ss-convolution-rectangles-2.webp",
      alt: "两个宽度不同的矩形脉冲卷积得到梯形脉冲，标注支撑区间端点 a+c、a+d、b+c、b+d 与梯形高",
      caption: "不等宽矩形脉冲的卷积：梯形（高 = 短底 × h1 × h2）",
    },
  ],
  "ss-ft-pairs-delta-step": [
    {
      src: "/recite/signals/ss-ft-pairs-table-1.webp",
      alt: "常见傅里叶变换对表：冲激、阶跃、常数、符号函数与指数信号",
      caption: "常用傅里叶变换对（时域 ↔ 频域）",
    },
  ],
  "ss-ft-pairs-exponential": [
    {
      src: "/recite/signals/ss-ft-pairs-table-1.webp",
      alt: "指数信号及其傅里叶变换对，与冲激、阶跃等常用变换对并列",
      caption: "指数信号与常用变换对表",
    },
  ],
  "ss-ft-pairs-gate-triangle": [
    {
      src: "/recite/signals/ss-ft-pairs-gate-triangle.svg",
      alt: "门函数、三角形脉冲及其傅里叶变换：矩形↔Sa，三角形↔Sa²",
      caption: "矩形与三角形脉冲的时域波形和频谱",
    },
    {
      src: "/recite/signals/ss-ft-pairs-table-3.webp",
      alt: "门函数与三角形脉冲的时域波形及其傅里叶变换 Sa 与 Sa²",
      caption: "门函数、三角形脉冲变换对",
    },
  ],
  "ss-ft-pairs-gaussian": [
    {
      src: "/recite/signals/ss-ft-pairs-gaussian-pair.webp",
      alt: "高斯脉冲与它的傅里叶变换：仍为高斯脉冲，时域越窄频域越宽",
      caption: "高斯变换对：e^(−(t/τ)²)↔√πτ e^(−(ωτ/2)²)",
    },
  ],
  "ss-ft-pairs-impulse-train": [
    {
      src: "/recite/signals/ss-ft-pairs-impulse-train-standard.webp",
      alt: "周期冲激串的时域波形与频域冲激串，间隔分别为 Ts 与 ωs=2π/Ts",
      caption: "标准冲激串变换对：时域间隔 Ts，频域间隔 ωs=2π/Ts",
    },
    {
      src: "/recite/signals/ss-ft-pairs-impulse-train-6.webp",
      alt: "交替冲激序列的时域波形",
      caption: "交替正负冲激序列",
    },
    {
      src: "/recite/signals/ss-ft-pairs-impulse-train-7.webp",
      alt: "交替冲激序列的频域冲激串",
      caption: "交替冲激序列的频谱",
    },
  ],
  "ss-ft-pairs-sa": [
    {
      src: "/recite/signals/ss-ft-pairs-sa-pair.webp",
      alt: "Sa(at) 对应矩形频谱、Sa²(at) 对应三角形频谱的时域与频域对照",
      caption: "Sa 变换对：Sa(at)↔(π/a)g₂ₐ(ω)，Sa²(at)↔(π/a)(1−|ω|/2a)",
    },
  ],
  "ss-ft-pairs-sinusoid": [
    {
      src: "/recite/signals/ss-ft-pairs-sinusoid-3.webp",
      alt: "余弦信号的频谱：在 ±ω0 处各有一个强度 π 的冲激",
      caption: "余弦信号的频域冲激对",
    },
    {
      src: "/recite/signals/ss-ft-pairs-sinusoid-4.webp",
      alt: "正弦信号的频谱：正、负频率处的冲激强度分别为 −jπ、+jπ",
      caption: "正弦信号的频域冲激对",
    },
  ],
  "ss-laplace-circuit-models": [
    {
      src: "/recite/signals/ss-laplace-circuit-models-table.webp",
      alt: "电阻、电感、电容的时域模型与 s 域模型对照",
      caption: "RLC 元件的 s 域模型",
    },
  ],
  "ss-laplace-other-elements": [
    {
      src: "/recite/signals/ss-laplace-coupled-series.webp",
      alt: "耦合电感的串联去耦等效",
      caption: "耦合电感串联去耦",
    },
    {
      src: "/recite/signals/ss-laplace-coupled-parallel.webp",
      alt: "耦合电感的并联去耦等效",
      caption: "耦合电感并联去耦",
    },
    {
      src: "/recite/signals/ss-laplace-transformer.webp",
      alt: "理想变压器的电压、电流关系",
      caption: "理想变压器模型",
    },
    {
      src: "/recite/signals/ss-laplace-opamp-model.webp",
      alt: "运算放大器的 s 域模型及其等效受控源模型，V2=AV3",
      caption: "运算放大器的 s 域模型（倒相时 V2=−AV3）",
    },
  ],
  "ss-sample-bandpass": [
    {
      src: "/recite/signals/ss-sample-bandpass-spectrum.webp",
      alt: "带通信号的频谱：带宽 B=f_H−f_L，抽样率可低于 2f_H",
      caption: "带通信号频谱与上下截止频率",
    },
  ],
  "ss-sample-ideal-impulse": [
    {
      src: "/recite/signals/ss-sample-ideal-impulse-8.webp",
      alt: "理想冲激抽样：连续信号 × 冲激串 = 抽样信号",
      caption: "理想冲激抽样的时域波形",
    },
  ],
  "ss-sample-nyquist": [
    {
      src: "/recite/signals/ss-sample-nyquist-9.webp",
      alt: "抽样后频谱以 ωs 为周期重复；必须避免频谱混叠",
      caption: "冲激抽样前后的频谱",
    },
  ],
  "ss-sample-rectangular": [
    {
      src: "/recite/signals/ss-sample-rectangular-10.webp",
      alt: "矩形脉冲抽样及其频谱卷积过程",
      caption: "矩形脉冲抽样的时域和频域",
    },
  ],
  "ss-time-full-response": [
    {
      src: "/recite/signals/ss-time-full-response-2.webp",
      alt: "全响应、零输入/零状态响应与自由/强迫响应的关系",
      caption: "各种响应之间的分解关系",
    },
  ],
  "ss-time-impulse-matching": [
    {
      src: "/recite/signals/ss-time-impulse-matching-flow.webp",
      alt: "冲激函数匹配法的待定系数流程",
      caption: "冲激函数匹配法求解流程",
    },
  ],
};
