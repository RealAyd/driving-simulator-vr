/** What a scenario set's start card has to say besides its name: the last paragraph of its briefing (whose map it is built from, that it is
 * no confirmed test route and no official result). */
export const noticeOf=(briefing:string):string=>briefing.split(/\n\n+/).at(-1)!;
