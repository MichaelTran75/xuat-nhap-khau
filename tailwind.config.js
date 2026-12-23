module.exports = {
  content: [__dirname + '/src/page.html', __dirname + '/src/charts.js'],
  theme: {
    extend: {
      colors: { primary: '#002D5C', ruby: '#A94442', emerald: '#2C7A7B', gold: '#B7791F', paper: '#E2D6C0' },
      fontFamily: { sans: ['"Be Vietnam Pro"', 'sans-serif'], serif: ['"Playfair Display"', 'serif'] },
    },
  },
};
