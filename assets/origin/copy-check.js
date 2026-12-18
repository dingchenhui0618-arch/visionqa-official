/* Public copy demo. Local string checks only, one example per matching category. */
(() => {
  'use strict';

  const alternative = ['平替', '商品比较', '这个词暗示两件商品可以互相替代。', '说明实际穿着体验，写清具体差异。'];
  const examples = new Map([
    ['douyin', [
      ['全网最低', '价格比较', '这句话把比较范围扩大到了全网。', '删去全网比价，写明实际售价或活动范围。'],
      ['同款', '商品关联', '读者可能以为两件商品来自同一品牌。', '写清版型、颜色或面料等相似之处。'],
      alternative
    ]],
    ['xiaohongshu', [
      alternative,
      ['保姆级', '宣传用语', '这个词承诺了教程的详细程度。', '用步骤数或搭配场景说明内容。']
    ]],
    ['shipinhao', [
      ['点赞领', '互动条件', '领取福利与点赞绑定。', '分开说明活动条件和领取方式。'],
      ['转发抽奖', '互动条件', '参与抽奖与转发绑定。', '移除转发要求，说明活动规则。']
    ]]
  ]);
  const shared = [
    ['最', '绝对化用语', '请结合上下文，核对是否作了绝对承诺。', '若在宣传商品，改写成可核实的细节。'],
    ['第一', '排名表述', '排名的范围和时间需要核实。', '给出可查来源，或去掉排名。'],
    ['唯一', '排他表述', '请确认是否有依据排除其他选择。', '用具体设计特点说明差异。']
  ];

  window.VQCopyCheck = (text, platform) => {
    const local = examples.get(platform);
    if (!local || typeof text !== 'string') return [];
    const hits = [];
    for (const group of [local, shared]) {
      const match = group.find(([term]) => text.includes(term));
      if (match) {
        const [term, title, basis, fix] = match;
        hits.push({ term, title, basis, fix });
      }
    }
    return hits;
  };
})();
