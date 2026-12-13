import { marked } from 'marked';
import { markedTerminal } from 'marked-terminal';
import chalk from 'chalk';

marked.use(markedTerminal({
  heading: (text: string) => '\n' + chalk.bold.cyan(text) + '\n',
  strong: (text: string) => chalk.bold.white(text),
  em: (text: string) => chalk.italic(text),
  code: (code: string) => chalk.bgGray.white(' ' + code + ' '),
  codespan: (code: string) => chalk.cyan('`' + code + '`'),
  link: (text: string) => chalk.underline.blue(text),
  listitem: (text: string) => '  ' + chalk.cyan('•') + ' ' + text,
}));

export function renderMarkdown(text: string): string {
  return marked(text) as string;
}
