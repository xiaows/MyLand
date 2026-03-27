export const toolbox = {
  kind: 'categoryToolbox',
  contents: [
    {
      kind: 'category',
      name: '行为',
      colour: '210',
      contents: [
        { kind: 'block', type: 'move_forward' },
        { kind: 'block', type: 'turn_left' },
        { kind: 'block', type: 'turn_right' },
      ],
    },
    {
      kind: 'category',
      name: '逻辑',
      colour: '120',
      contents: [
        { kind: 'block', type: 'repeat_times' },
      ],
    },
  ],
};
