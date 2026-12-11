module.exports = async (p) => {
  const dir = '/home/user/shiftolic/apollo/source/www.apollocorp.com/fonts/';
  await p.route(/webflow-files-prod\.global\.ssl\.fastly\.net\/.*-(CenturyGothic\w*)\.woff2/, r => {
    const m = r.request().url().match(/-(CenturyGothic\w*)\.woff2/);
    r.fulfill({ path: dir + m[1] + '.woff2', contentType: 'font/woff2', headers: {'access-control-allow-origin':'*'} });
  });
  await p.route(/google-analytics|googletagmanager/, r => r.abort());
};
