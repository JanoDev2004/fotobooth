const makeStageBgAssets = (folderName, files) =>
  files.map((file, idx) => {
    const baseName = file.replace(/\.[^/.]+$/, '');
    return {
      id: `stage-bg-${idx + 1}`,
      name: baseName,
      src: `/${encodeURIComponent(folderName)}/${encodeURIComponent(file)}`,
    };
  });

export const STAGE_BACKGROUND_FOLDERS = [
  {
    id: 'stage-background',
    folderName: 'stage background',
    items: makeStageBgAssets('stage background', [
      '1035335401843066945.jpg',
      '1097471002987718678.jpg',
      '1111544751855943662.jpg',
      '1137862662137625719.jpg',
      '51509989482260570.jpg',
      '628111479339969531.jpg',
      '746753181979257327.jpg',
      '924363892255327386.jpg',
      '957648308285755913.jpg',
      'Web wallpaper Halloween spooky.jpg',
      'Avengers Doomsday Background.jpg',
    ]),
  },
];
