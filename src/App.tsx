import React, { useState, useEffect } from 'react';
import { Brain, Globe, Trophy, ShoppingBag, Cpu, Calculator } from 'lucide-react';

interface Feature {
  id: number;
  text: string;
}

interface FeatureBubblesProps {
  features: Feature[];
  isVisible: boolean;
}

function useIsMobile() {
  const [isMobile, setIsMobile] = useState(false);

  useEffect(() => {
    const checkIsMobile = () => {
      setIsMobile(window.innerWidth < 768);
    };

    checkIsMobile();
    window.addEventListener('resize', checkIsMobile);

    return () => window.removeEventListener('resize', checkIsMobile);
  }, []);

  return isMobile;
}

function FeatureBubbles({ features, isVisible }: FeatureBubblesProps) {
  const isMobile = useIsMobile();

  return (
    <div className={`
      ${isMobile
        ? 'static mt-2'
        : 'absolute top-full left-1/2 transform -translate-x-1/2 mt-1'
      }
      z-10 w-full
    `}>
      <div
        className={`
          flex flex-wrap gap-2 transition-all duration-300
          ${isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4 pointer-events-none'}
          ${isMobile ? 'justify-start' : 'justify-center'}
        `}
        style={{
          width: '100%',
          maxWidth: isMobile ? '100%' : '90vw'
        }}
      >
        {features.map((feature, index, array) => {
          // 计算是否是最后一个且总数为奇数
          const isLastAndOdd = index === array.length - 1 && array.length % 2 === 1;

          // 估算文本长度（中文字符计为2，其他字符计为1）
          const textLength = feature.text.split('').reduce((acc, char) => {
            return acc + (/[\u4e00-\u9fa5]/.test(char) ? 2 : 1);
          }, 0);

          // 根据文本长度计算气泡宽度（动态缩放）
          const dynamicWidth = Math.min(Math.max(textLength * 15, 100), 130); // 限制增长范围在100%-130%

          return (
            <div
              key={feature.id}
              className={`
                bg-white rounded-2xl shadow-lg p-2 sm:p-3 animate-float
                ${isLastAndOdd && isMobile ? 'mx-auto' : ''}
              `}
              style={{
                transitionDelay: `${index * 100}ms`,
                animationDelay: `${index * 200}ms`,
                width: isMobile
                  ? isLastAndOdd
                    ? `calc(50% - 4px)`
                    : `calc(50% - 4px)`
                  : '160px',
                minHeight: isMobile ? '40px' : '50px',
                flex: isLastAndOdd && isMobile ? '0 0 auto' : undefined,
                transform: `scale(${dynamicWidth / 100})`,
                transformOrigin: 'center center'
              }}
            >
              <p className="text-xs sm:text-sm text-gray-800 whitespace-normal break-words">
                {feature.text}
              </p>
            </div>
          );
        })}
      </div>
    </div>
  );
}

interface CategoryItemProps {
  text: string;
  features: Feature[];
}

function CategoryItem({ text, features }: CategoryItemProps) {
  const [showFeatures, setShowFeatures] = useState(false);
  const isMobile = useIsMobile();

  useEffect(() => {
    if (isMobile) {
      setShowFeatures(true);
    } else {
      setShowFeatures(false);
    }
  }, [isMobile]);

  return (
    <div className={`
      relative group mb-8 sm:mb-16
      ${isMobile ? 'flex flex-col' : ''}
    `}>
      <div
        className={`
          text-xl sm:text-2xl text-gray-800 font-light cursor-pointer
          transition-all duration-300 hover:text-gray-900
          py-2 sm:py-4 px-4 sm:px-8 -mx-4 sm:-mx-8 hover:bg-gray-50 rounded-lg
          ${isMobile ? 'hover:bg-transparent' : ''}
        `}
        {...(!isMobile && {
          onMouseEnter: () => setShowFeatures(true),
          onMouseLeave: () => setShowFeatures(false)
        })}
      >
        <p>{text}</p>
      </div>
      <FeatureBubbles features={features} isVisible={showFeatures} />
    </div>
  );
}

function Section({ children, className = '' }: { children: React.ReactNode, className?: string }) {
  return (
    <div className={`min-h-screen w-full flex items-center justify-center bg-white ${className}`}>
      <div className="w-full max-w-6xl mx-auto px-4 sm:px-8 lg:px-12">
        {children}
      </div>
    </div>
  );
}

function PricingCalculator() {
  const [customerType, setCustomerType] = useState<'new' | 'old'>('new');
  // New company add-ons (base is mandatory)
  const [groupCount, setGroupCount] = useState(1); // 基础之上，每组含2远程+1线路，至少1组
  const [newRemoteAddOns, setNewRemoteAddOns] = useState(0);
  const [newLineAddOns, setNewLineAddOns] = useState(0);
  // Old company renewals and add-ons
  const [oldLineRenewals, setOldLineRenewals] = useState(0);
  const [oldRemoteAddOns, setOldRemoteAddOns] = useState(0);
  const [oldLineAddOns, setOldLineAddOns] = useState(0);

  const BASE_PRICE = 26000; // 新公司必选
  const REMOTE_INCLUDED_COUNT = 2; // 赠送数量（价值说明）
  const REMOTE_INCLUDED_VALUE = 2000; // 价值
  const LINE_INCLUDED_FIRST_YEAR_VALUE = 1500; // 价值（首年）
  const LINE_RENEWAL_PRICE = 1000; // 第二年起续费
  const REMOTE_ADDON_PRICE = 799; // 扩展远程系统
  const LINE_ADDON_PRICE = 1000; // 扩展独立线路（新增）

  const includedRemoteCount = groupCount * REMOTE_INCLUDED_COUNT;
  const includedLineCount = groupCount * 1;
  const canAddOns = groupCount >= 1;
  const newRemoteMax = canAddOns ? groupCount * 2 : 0;
  const newLineMax = canAddOns ? groupCount * 2 : 0;

  useEffect(() => {
    if (customerType !== 'new') return;
    if (newRemoteAddOns > newRemoteMax) {
      setNewRemoteAddOns(newRemoteMax);
    }
    if (newLineAddOns > newLineMax) {
      setNewLineAddOns(newLineMax);
    }
  }, [groupCount, customerType, newRemoteAddOns, newRemoteMax, newLineAddOns, newLineMax]);

  const total = (() => {
    if (customerType === 'new') {
      // 基础开发费用固定 + 组之外的扩展
      return BASE_PRICE + newRemoteAddOns * REMOTE_ADDON_PRICE + newLineAddOns * LINE_ADDON_PRICE;
    }
    // old
    return (
      oldLineRenewals * LINE_RENEWAL_PRICE +
      oldRemoteAddOns * REMOTE_ADDON_PRICE +
      oldLineAddOns * LINE_ADDON_PRICE
    );
  })();

  const referralRebate = Math.floor(total * 0.15);

  return (
    <Section className="snap-start">
      <div className="text-center px-4 sm:px-0">
        <Calculator className="w-16 h-16 sm:w-24 sm:h-24 mx-auto mb-4 sm:mb-8 text-gray-900" />
        <h2 className="text-2xl sm:text-5xl font-semibold mb-6 sm:mb-10 bg-gradient-to-r from-gray-900 to-gray-600 bg-clip-text text-transparent">
          服务与报价
        </h2>
        <div className="max-w-4xl mx-auto bg-white rounded-2xl shadow-lg p-4 sm:p-8">
          {/* Tabs */}
          <div className="flex justify-center mb-6 sm:mb-8">
            <div className="inline-flex rounded-xl bg-gray-100 p-1">
              <button
                onClick={() => setCustomerType('new')}
                className={`px-4 py-2 rounded-lg text-sm sm:text-base transition-all ${
                  customerType === 'new' ? 'bg-white shadow border border-gray-200' : 'text-gray-600'
                }`}
              >
                新公司
              </button>
              <button
                onClick={() => setCustomerType('old')}
                className={`px-4 py-2 rounded-lg text-sm sm:text-base transition-all ${
                  customerType === 'old' ? 'bg-white shadow border border-gray-200' : 'text-gray-600'
                }`}
              >
                老公司
              </button>
            </div>
          </div>

          {/* Panels */}
          {customerType === 'new' ? (
            <div className="space-y-6 sm:space-y-8">
              {/* Base mandatory */}
              <div className="text-left border border-gray-200 rounded-xl p-4 sm:p-6">
                <h3 className="text-lg sm:text-xl font-semibold mb-2">基础费用（必选）</h3>
                <p className="text-2xl sm:text-3xl font-bold">¥{BASE_PRICE.toLocaleString()}</p>
                <ul className="mt-3 sm:mt-4 text-sm sm:text-base text-gray-700 space-y-1">
                  <li>赠送一台系统修改完成的主机电脑（支持2个USB同时使用）</li>
                  <li>赠送技术支持费 + 客服支持</li>
                </ul>
              </div>

              {/* Included value per group */}
              <div className="text-left border border-gray-200 rounded-xl p-4 sm:p-6 bg-gray-50">
                <h4 className="text-base sm:text-lg font-medium mb-2">基础之上可选组（2 远程 + 1 线路）</h4>
                <div className="flex flex-col sm:flex-row items-stretch sm:items-start justify-between gap-4">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4 flex-1 w-full">
                    <div className="rounded-lg border border-gray-200 p-3 bg-white w-full">
                      <div className="text-sm text-gray-600">远程系统</div>
                      <div className="text-lg font-semibold">{includedRemoteCount} 个</div>
                      <div className="text-xs text-gray-500 break-words">每组含 2 个（参考单价 ¥{REMOTE_INCLUDED_VALUE.toLocaleString()}）</div>
                    </div>
                    <div className="rounded-lg border border-gray-200 p-3 bg-white w-full">
                      <div className="text-sm text-gray-600">独立线路（首年）</div>
                      <div className="text-lg font-semibold">{includedLineCount} 条</div>
                      <div className="text-xs text-gray-500 break-words">每组含 1 条（首年参考 ¥{LINE_INCLUDED_FIRST_YEAR_VALUE.toLocaleString()}）</div>
                    </div>
                  </div>
                  <div className="flex items-center gap-2 mt-3 sm:mt-0 sm:self-center">
                    <button
                      className="px-2 py-1 rounded border border-gray-300 text-gray-700"
                      onClick={() => setGroupCount(Math.max(1, groupCount - 1))}
                    >
                      -
                    </button>
                    <input
                      type="number"
                      min={1}
                      value={groupCount}
                      onChange={(e) => setGroupCount(Math.max(1, parseInt(e.target.value) || 1))}
                      className="w-20 text-center border rounded-md py-1"
                    />
                    <button
                      className="px-2 py-1 rounded border border-gray-300 text-gray-700"
                      onClick={() => setGroupCount(groupCount + 1)}
                    >
                      +
                    </button>
                  </div>
                </div>
              </div>

              {/* Add-ons */}
              <div className="text-left border border-gray-200 rounded-xl p-4 sm:p-6">
                <h3 className="text-lg sm:text-xl font-semibold mb-3">可选扩展（不单独销售）</h3>
                <div className="space-y-4">
                  <div className="flex items-center justify-between gap-4">
                    <div>
                      <div className="font-medium">远程系统</div>
                      <div className="text-sm text-gray-600">¥{REMOTE_ADDON_PRICE}/个</div>
                    </div>
                  <div className="flex items-center gap-2">
                    {(() => {
                      const canDec = canAddOns && newRemoteAddOns > 0;
                      const canInc = canAddOns && newRemoteAddOns < newRemoteMax;
                      return (
                        <>
                          <button
                            className={`px-2 py-1 rounded border ${canDec ? 'border-gray-300 text-gray-700' : 'border-gray-200 text-gray-400 cursor-not-allowed'}`}
                            onClick={() => canDec && setNewRemoteAddOns(Math.max(0, newRemoteAddOns - 1))}
                          >
                            -
                          </button>
                          <input
                            type="number"
                            min={0}
                            max={newRemoteMax}
                            value={newRemoteAddOns}
                            onChange={(e) => {
                              if (!canAddOns) return;
                              const v = Math.max(0, Math.min(newRemoteMax, parseInt(e.target.value) || 0));
                              setNewRemoteAddOns(v);
                            }}
                            disabled={!canAddOns}
                            className={`w-16 text-center border rounded-md py-1 ${canAddOns ? '' : 'bg-gray-50 text-gray-400 cursor-not-allowed'}`}
                          />
                          <button
                            className={`px-2 py-1 rounded border ${canInc ? 'border-gray-300 text-gray-700' : 'border-gray-200 text-gray-400 cursor-not-allowed'}`}
                            onClick={() => canInc && setNewRemoteAddOns(newRemoteAddOns + 1)}
                          >
                            +
                          </button>
                        </>
                      );
                    })()}
                  </div>
                  <div className="text-xs text-gray-500">上限：{newRemoteMax}</div>
                  </div>

                  <div className="flex items-center justify-between gap-4">
                    <div>
                      <div className="font-medium">独立线路（新增）</div>
                      <div className="text-sm text-gray-600">¥{LINE_ADDON_PRICE}/条</div>
                    </div>
                  <div className="flex items-center gap-2">
                    {(() => {
                      const canDec = canAddOns && newLineAddOns > 0;
                      const canInc = canAddOns && newLineAddOns < newLineMax;
                      return (
                        <>
                          <button
                            className={`px-2 py-1 rounded border ${canDec ? 'border-gray-300 text-gray-700' : 'border-gray-200 text-gray-400 cursor-not-allowed'}`}
                            onClick={() => canDec && setNewLineAddOns(Math.max(0, newLineAddOns - 1))}
                          >
                            -
                          </button>
                          <input
                            type="number"
                            min={0}
                            max={newLineMax}
                            value={newLineAddOns}
                            onChange={(e) => {
                              if (!canAddOns) return;
                              const v = Math.max(0, Math.min(newLineMax, parseInt(e.target.value) || 0));
                              setNewLineAddOns(v);
                            }}
                            disabled={!canAddOns}
                            className={`w-16 text-center border rounded-md py-1 ${canAddOns ? '' : 'bg-gray-50 text-gray-400 cursor-not-allowed'}`}
                          />
                          <button
                            className={`px-2 py-1 rounded border ${canInc ? 'border-gray-300 text-gray-700' : 'border-gray-200 text-gray-400 cursor-not-allowed'}`}
                            onClick={() => canInc && setNewLineAddOns(newLineAddOns + 1)}
                          >
                            +
                          </button>
                        </>
                      );
                    })()}
                  </div>
                  <div className="text-xs text-gray-500">上限：{newLineMax}</div>
                  </div>
                </div>
                <p className="text-xs text-gray-500 mt-3">扩展内容仅在购买基础组合（2 个远程 + 1 条线路）后可用，不单独销售。</p>
              </div>
            </div>
          ) : (
            <div className="space-y-6 sm:space-y-8">
              {/* Renewals */}
              <div className="text-left border border-gray-200 rounded-xl p-4 sm:p-6">
                <h3 className="text-lg sm:text-xl font-semibold mb-3">续费与扩展</h3>
                <div className="space-y-4">
                  <div className="flex items-center justify-between gap-4">
                    <div>
                      <div className="font-medium">独立线路续费</div>
                      <div className="text-sm text-gray-600">¥{LINE_RENEWAL_PRICE}/条（第二年起）</div>
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        className="px-2 py-1 rounded border border-gray-300 text-gray-700"
                        onClick={() => setOldLineRenewals(Math.max(0, oldLineRenewals - 1))}
                      >
                        -
                      </button>
                      <input
                        type="number"
                        min={0}
                        value={oldLineRenewals}
                        onChange={(e) => setOldLineRenewals(Math.max(0, parseInt(e.target.value) || 0))}
                        className="w-16 text-center border rounded-md py-1"
                      />
                      <button
                        className="px-2 py-1 rounded border border-gray-300 text-gray-700"
                        onClick={() => setOldLineRenewals(oldLineRenewals + 1)}
                      >
                        +
                      </button>
                    </div>
                  </div>

                  <div className="flex items-center justify-between gap-4">
                    <div>
                      <div className="font-medium">远程系统（扩展）</div>
                      <div className="text-sm text-gray-600">¥{REMOTE_ADDON_PRICE}/个</div>
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        className="px-2 py-1 rounded border border-gray-300 text-gray-700"
                        onClick={() => setOldRemoteAddOns(Math.max(0, oldRemoteAddOns - 1))}
                      >
                        -
                      </button>
                      <input
                        type="number"
                        min={0}
                        value={oldRemoteAddOns}
                        onChange={(e) => setOldRemoteAddOns(Math.max(0, parseInt(e.target.value) || 0))}
                        className="w-16 text-center border rounded-md py-1"
                      />
                      <button
                        className="px-2 py-1 rounded border border-gray-300 text-gray-700"
                        onClick={() => setOldRemoteAddOns(oldRemoteAddOns + 1)}
                      >
                        +
                      </button>
                    </div>
                  </div>

                  <div className="flex items-center justify-between gap-4">
                    <div>
                      <div className="font-medium">独立线路（新增）</div>
                      <div className="text-sm text-gray-600">¥{LINE_ADDON_PRICE}/条</div>
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        className="px-2 py-1 rounded border border-gray-300 text-gray-700"
                        onClick={() => setOldLineAddOns(Math.max(0, oldLineAddOns - 1))}
                      >
                        -
                      </button>
                      <input
                        type="number"
                        min={0}
                        value={oldLineAddOns}
                        onChange={(e) => setOldLineAddOns(Math.max(0, parseInt(e.target.value) || 0))}
                        className="w-16 text-center border rounded-md py-1"
                      />
                      <button
                        className="px-2 py-1 rounded border border-gray-300 text-gray-700"
                        onClick={() => setOldLineAddOns(oldLineAddOns + 1)}
                      >
                        +
                      </button>
                    </div>
                  </div>
                </div>
                <p className="text-xs text-gray-500 mt-3">您已是老客户，可按需续费或扩展。</p>
              </div>
            </div>
          )}

          {/* Total and notes */
          }
          <div className="border-t mt-6 sm:mt-8 pt-6 sm:pt-8 text-left">
            <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-3">
              <div>
                <div className="text-sm text-gray-500 mb-1">当前合计</div>
                <div className="text-2xl sm:text-3xl font-bold">¥{total.toLocaleString()}</div>
              </div>
              {customerType === 'new' ? (
                <div className="text-sm text-gray-600">
                  介绍新客户返利：第一笔消费的 <span className="font-semibold">15%</span>
                  {total > 0 && (
                    <span className="ml-2 text-gray-500">（约 ¥{referralRebate.toLocaleString()}）</span>
                  )}
                </div>
              ) : (
                <div className="text-sm text-gray-600">
                  介绍新客户返利政策：新客户首笔消费返利 <span className="font-semibold">15%</span>（以实际结算为准）。
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Disclaimer */}
        <p className="mt-4 sm:mt-6 text-xs sm:text-sm text-gray-500">
          本页面价格为参考说明，非最终报价，不构成任何要约或法律承诺；具体服务内容与费用以双方签署的正式合同、订单或确认文件为准。本公司保留对服务方案与价格的调整权及最终解释权。
        </p>
      </div>
    </Section>
  );
}

function App() {
  const sections = {
    technicalStrength: [
      {
        text: "电商平台架构设计",
        features: [
          { id: 1, text: "高承载社交平台" },
          { id: 2, text: "高并发游戏账号交易" }
        ]
      },
      {
        text: "学术图像相似检测引擎",
        features: [
          { id: 1, text: "多算法融合：pHash+ResNet50/CLIP/DenseNet121/Swin/DiNOv2" },
          { id: 2, text: "分层检测：哈希粗筛→特征匹配→语义相似" },
          { id: 3, text: "业务策略：篇内查、策略查、全库查" }
        ]
      },
      {
        text: "工程与可解释",
        features: [
          { id: 1, text: "任务切片并行，断点续跑与回放" },
          { id: 2, text: "可疑自动打标，专家审核工作流" },
          { id: 3, text: "算法版本/参数/数据血缘留痕，审计追责" }
        ]
      },
      {
        text: "大规模检索性能",
        features: [
          { id: 1, text: "Milvus/FAISS 亿级索引毫秒级召回" },
          { id: 2, text: "SIMD/GPU 加速，吞吐与延迟可控" },
          { id: 3, text: "匹配对/置信区间可视化解释" }
        ]
      }
    ],
    sportsIndustry: [
      {
        text: "项目背景与价值",
        features: [
          { id: 1, text: "学术不端突出：图像重复、数据造假难以识别" },
          { id: 2, text: "填补图像检测空白，支撑学术诚信建设" },
          { id: 3, text: "精准识别重复/篡改/可疑图表，提升审核效率" }
        ]
      },
      {
        text: "检测策略与场景",
        features: [
          { id: 1, text: "篇内查重：单篇文献内部重复检测" },
          { id: 2, text: "策略查重：按时间/关键词/领域定向检测" },
          { id: 3, text: "全库查重：跨全库相似检索与发现" }
        ]
      },
      {
        text: "核心业务引擎",
        features: [
          { id: 1, text: "上传/策略检索/专家审核/报告生成全流程" },
          { id: 2, text: "多算法融合：pHash+ResNet50/CLIP/DenseNet121/Swin/DiNOv2" },
          { id: 3, text: "覆盖完全/部分/旋转/缩放/颜色调整等相似" }
        ]
      },
      {
        text: "分层检测架构",
        features: [
          { id: 1, text: "哈希粗筛→特征匹配精排→语义相似分析" },
          { id: 2, text: "智能去噪/畸变矫正/仿射鲁棒预处理" },
          { id: 3, text: "按图表/照片/示意图应用差异化阈值与后处理" }
        ]
      },
      {
        text: "工程与可解释",
        features: [
          { id: 1, text: "任务切片并行，支持断点续跑与回放" },
          { id: 2, text: "可疑结果自动打标，纳入专家审核候选" },
          { id: 3, text: "算法版本/参数/数据血缘留痕，便于审计追责" }
        ]
      },
      {
        text: "大规模检索性能",
        features: [
          { id: 1, text: "Milvus/FAISS 向量库：亿级索引毫秒级召回" },
          { id: 2, text: "SIMD/GPU 加速，吞吐与延迟可控" },
          { id: 3, text: "特征点/匹配对/置信区间可视化解释" }
        ]
      }
    ],
    businessCapabilities: [
      {
        text: "线上业务",
        features: [
          { id: 1, text: "解决体育资源获取难" },
          { id: 2, text: "降低参与门槛" },
          { id: 3, text: "提供便捷报名通道" }
        ]
      },
      {
        text: "海外开发",
        features: [
          { id: 1, text: "海外项目国内访问线路优化与部署" },
          { id: 2, text: "海外TK渠道部署与优化" },
          { id: 3, text: "亚马逊商用级独立稳定线路部署与优化" },
          { id: 4, text: "海外社交平台部署与优化" }
        ]
      },
      {
        text: "跨境业务",
        features: [
          { id: 1, text: "解决优质货源问题" },
          { id: 2, text: "降低中间环节成本" },
          { id: 3, text: "降低商品出海门槛" }
        ]
      }
    ],
    sportsEcosystem: [
      {
        text: "全年龄覆盖的活动体系",
        features: [
          { id: 1, text: "响应国家全民健身号召" },
          { id: 2, text: "承接万亿体育市场流量" },
          { id: 3, text: "满足不同年龄段运动需求" }
        ]
      },
      {
        text: "线上线下联动的运营模式",
        features: [
          { id: 1, text: "打通流量转化壁垒" },
          { id: 2, text: "提升用户留存率" },
          { id: 3, text: "实现数据精准运营" }
        ]
      },
      {
        text: "专业赛事IP打造能力",
        features: [
          { id: 1, text: "树立行业标准" },
          { id: 2, text: "提升品牌影响力" },
          { id: 3, text: "创造商业价值" }
        ]
      }
    ],
    crossBorderEcommerce: [
      {
        text: "TK海外渠道建设",
        features: [
          { id: 1, text: "突破地域限制" },
          { id: 2, text: "开拓国际市场" },
          { id: 3, text: "实现品牌出海" }
        ]
      },
      {
        text: "日本独立站运营",
        features: [
          { id: 1, text: "避免平台依赖" },
          { id: 2, text: "提高品牌自主性" },
          { id: 3, text: "增加利润空间" }
        ]
      },
      {
        text: "海外隐私线路搭建",
        features: [
          { id: 1, text: "保障数据安全" },
          { id: 2, text: "规避审查风险" },
          { id: 3, text: "提供稳定服务" }
        ]
      }
    ],
    technology: [
      {
        text: "AI智能广告投放",
        features: [
          { id: 1, text: "精准用户画像" },
          { id: 2, text: "降低营销成本" },
          { id: 3, text: "提升投放效率" }
        ]
      },
      {
        text: "AI大模型搜推",
        features: [
          { id: 1, text: "个性化推荐" },
          { id: 2, text: "提升用户体验" },
          { id: 3, text: "增加转化率" }
        ]
      },
      {
        text: "数字化运营",
        features: [
          { id: 1, text: "实现精细化管理" },
          { id: 2, text: "提供数据决策支持" },
          { id: 3, text: "优化运营效率" }
        ]
      }
    ]
  };

  return (
    <div className="snap-y snap-mandatory h-screen overflow-y-scroll">
      {/* Pricing Calculator - 移到第一位 */}
      <PricingCalculator />

      {/* Technical Strength */}
      <Section className="snap-start">
        <div className="text-center">
          <Brain className="w-16 h-16 sm:w-24 sm:h-24 mx-auto mb-4 sm:mb-8 text-gray-900" />
          <h2 className="text-3xl sm:text-5xl font-semibold mb-8 sm:mb-16 bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
            技术实力
          </h2>
          <div className="space-y-8 sm:space-y-12 relative">
            {sections.technicalStrength.map((item, index) => (
              <CategoryItem key={index} {...item} />
            ))}
          </div>
        </div>
      </Section>

      {/* Removed academic image similarity dedicated section - merged into 技术实力 */}

      {/* Multi-dimensional Business */}
      <Section className="snap-start">
        <div className="text-center">
          <Globe className="w-24 h-24 mx-auto mb-8 text-gray-900" />
          <h2 className="text-5xl font-semibold mb-16 bg-gradient-to-r from-purple-600 to-pink-600 bg-clip-text text-transparent">
            多维度业务能力
          </h2>
          <div className="space-y-12 relative">
            {sections.businessCapabilities.map((item, index) => (
              <CategoryItem key={index} {...item} />
            ))}
          </div>
        </div>
      </Section>

      {/* Sports Industry Ecosystem */}
      <Section className="snap-start">
        <div className="text-center">
          <Trophy className="w-24 h-24 mx-auto mb-8 text-gray-900" />
          <h2 className="text-5xl font-semibold mb-16 bg-gradient-to-r from-yellow-600 to-red-600 bg-clip-text text-transparent">
            体育产业生态圈
          </h2>
          <div className="space-y-12 relative">
            {sections.sportsEcosystem.map((item, index) => (
              <CategoryItem key={index} {...item} />
            ))}
          </div>
        </div>
      </Section>

      {/* Cross-border E-commerce */}
      <Section className="snap-start">
        <div className="text-center">
          <ShoppingBag className="w-24 h-24 mx-auto mb-8 text-gray-900" />
          <h2 className="text-5xl font-semibold mb-16 bg-gradient-to-r from-cyan-600 to-blue-600 bg-clip-text text-transparent">
            跨境电商布局
          </h2>
          <div className="space-y-12 relative">
            {sections.crossBorderEcommerce.map((item, index) => (
              <CategoryItem key={index} {...item} />
            ))}
          </div>
        </div>
      </Section>

      {/* Technology Empowerment */}
      <Section className="snap-start">
        <div className="text-center">
          <Cpu className="w-24 h-24 mx-auto mb-8 text-gray-900" />
          <h2 className="text-5xl font-semibold mb-16 bg-gradient-to-r from-indigo-600 to-purple-600 bg-clip-text text-transparent">
            技术赋能
          </h2>
          <div className="space-y-12 relative">
            {sections.technology.map((item, index) => (
              <CategoryItem key={index} {...item} />
            ))}
          </div>
        </div>
      </Section>
    </div>
  );
}

export default App;