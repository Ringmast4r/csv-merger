// Colours one recorded line for the film and the tiles. It changes no character of what the tool printed: it only wraps parts
// of the line in tags. <u> = rose, <b> = white, <s> = green, <i> = dim.
//   \x01 ... \x02   what was typed             \x03   the end of a line that waits for an answer
//   \x05            the start of a command line
//   ESC [ ... m     the colours convert.sh prints (blue, green, yellow, red, and back to plain)

const esc = s => s.replace(/&/g, '&amp;').replace(/</g, '&lt;');
const ANSI = { '0;34': 'u', '0;32': 's', '1;33': 'b', '0;31': 'u' };

export function paint(line) {
  if (line[0] === '\x05') return '<u>$</u> <b>' + esc(line.slice(1)) + '</b>';
  let html = esc(line.replace(/\x03$/, ''));
  if (/\x1b\[/.test(html)) {                                // a coloured line of convert.sh; a colour can run over several lines
    let open = paint.carry;
    html = (open ? `<${open}>` : '') + html.replace(/\x1b\[([0-9;]*)m/g, (_, code) => { const was = open; open = ANSI[code] || ''; return (was ? `</${was}>` : '') + (open ? `<${open}>` : ''); });
    paint.carry = open;
    return html + (open ? `</${open}>` : '');
  }
  if (paint.carry) return `<${paint.carry}>${html}</${paint.carry}>`;
  return html
    .replace(/\x01(.*?)\x02/, '<b>$1</b>')
    .replace(/^(\[\d+\/\d+\])( Processing: )(.*)$/, '<u>$1</u>$2<b>$3</b>')
    .replace(/^(\s*)(\[\+\])/, '$1<s>$2</s>')
    .replace(/^(\[\*\])/, '<u>$1</u>')
    .replace(/^(\[\d+\])( .*)$/, '<i>$1</i>$2')
    .replace(/^([=\-]{20,})$/, '<i>$1</i>')
    .replace(/^(\s*\*\*\* MERGE COMPLETE!? \*\*\*)$/, '<s>$1</s>')
    .replace(/^(\s*>>>\s+ALL FILES MERGED SUCCESSFULLY\s+&lt;&lt;&lt;)$/, '<s>$1</s>')
    .replace(/^(\s*>>> )(.*?: )(.*)$/, '<i>$1</i>$2<b>$3</b>')
    .replace(/^(\s*(?:CSV MERGER|SCANNING FOLDER\.\.\.|STARTING MERGE\.\.\.|\*\*\* YOU ARE ABOUT TO MERGE ALL THESE FILES INTO ONE \*\*\*))$/, '<b>$1</b>');
}
paint.carry = '';
paint.reset = () => { paint.carry = ''; };
