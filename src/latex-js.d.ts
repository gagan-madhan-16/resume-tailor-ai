declare module "latex.js" {
  export class HtmlGenerator {
    constructor(options?: Record<string, unknown>);
    domFragment(): DocumentFragment;
  }

  export function parse(source: string, options: { generator: HtmlGenerator }): HtmlGenerator;
}
