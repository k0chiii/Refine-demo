import { fixture, PAMPHLET, type App } from "./app";

/**
 * spec の前提をつくる手順（撮影も検証もしない。速く・同じ状態に着くことだけが仕事）。
 * spec はほかの spec の結果に頼らず、ここを組み合わせて自分の前提を用意する。
 * 終わったときのサインイン中の人は各関数の説明のとおり（次の手順の頭で signInAs し直してよい）
 */

/**
 * 制作者が制作物に最初の版を出す。終わると制作者のまま、第1版（/v/1）を開いている。
 * ready は紙面の描き終わりの待ち方（既定は PDF）
 */
export async function submitFirstRevision(
  app: App,
  title = PAMPHLET,
  files = [fixture("sample.pdf")],
  ready?: () => Promise<unknown>,
) {
  await app.signInAs("mock-nogiku-creator");
  const workPath = await app.openWork(title);
  await app.uploadRevision("最初の版を提出", files, "初稿。", () => app.tickSelfChecks());
  const revisionPath = await app.confirmRevision(1, ready);
  return { workPath, revisionPath };
}

/** 主管が制作物の媒体を選び直す（シードに無い種類の制作物を作る）。終わると主管のまま、制作物を開いている */
export async function changeMediaType(app: App, title: string, mediaLabel: string) {
  await app.signInAs("mock-nogiku-manager");
  const workPath = await app.openWork(title);
  await app.drawer("情報");
  await app.btn("編集").click();
  await app.dialog().getByRole("combobox", { name: "媒体" }).click();
  await app.settle();
  await app.page.getByRole("option", { name: mediaLabel, exact: true }).click();
  await app.settle();
  await app.dialog().locator("m3e-button", { hasText: "保存" }).click();
  await app.page.waitForSelector("m3e-dialog[open]", { state: "detached" });
  return workPath;
}

/** 制作者が次の版を出す（制作物の版を開いている前提）。終わると新しい版を開いている */
export async function submitNextRevision(
  app: App,
  n: number,
  summary = `第${n}版。`,
  files = [fixture("sample.pdf")],
) {
  await app.drawer("版");
  await app.uploadRevision("新しい版を提出", files, summary);
  return app.confirmRevision(n);
}

/** 主管が校正者を 1 人割り当てる。終わると主管のまま、制作物を開いている */
export async function assignReviewer(app: App, workPath: string) {
  const reviewer = await app.user("mock-nogiku-reviewer");
  await app.signInAs("mock-nogiku-manager");
  await app.go(workPath);
  await app.pdfReady();
  await app.drawer("情報");
  await app.btn("校正者を割り当てる").click();
  await app.page.waitForSelector('m3e-dialog[open] input[role="combobox"]');
  await app.pickUser(app.dialog(), reviewer.name);
  await app.dialog().locator("m3e-button", { hasText: "割り当てる" }).click();
  await app.page.waitForSelector("m3e-dialog[open]", { state: "detached" });
  return reviewer;
}

/** 校正者が版に位置なしのコメントを付ける。終わると校正者のまま、その版を開いている */
export async function reviewerComments(app: App, revisionPath: string, body: string) {
  await app.signInAs("mock-nogiku-reviewer");
  await app.go(revisionPath);
  await app.pdfReady();
  await app.drawer("コメント");
  await app.freeComment(body);
}

/** 制作者が SNS 投稿（画像 2 枚のカルーセル）を作って第1版として出す。終わると制作者のまま、第1版（/v/1）を開いている */
export async function submitSnsPost(app: App) {
  const page = app.page;
  await app.signInAs("mock-nogiku-creator");
  const workPath = await app.openWork("公式 Instagram 開催告知");
  await app.btn("投稿を作る").click();
  await page.waitForSelector(".post-edit .sp-figure, .post-edit");
  await page.locator(".post-edit textarea").first().fill("第100回五月祭のお知らせ。");
  await page.setInputFiles('.post-edit input[type="file"]', [
    fixture("poster.png"),
    fixture("notation-sample.png"),
  ]);
  await page.waitForSelector(".post-image__thumb");
  await page.locator(".choice-group m3e-button", { hasText: "カルーセル" }).click();
  for (const alt of await page.locator(".post-image input").all()) await alt.fill("告知の画像");
  await app.settle();
  await app.btn("版として提出").click();
  await page.waitForSelector("m3e-dialog[open]");
  await app.dialog().locator("m3e-button", { hasText: "アップロードを開始" }).click();
  await page.waitForFunction(
    () => document.querySelectorAll(".upload-item__state--verified").length >= 3,
    null,
    { timeout: 30_000 },
  );
  await app.dialog().locator("m3e-button", { hasText: "提出を確定する" }).click();
  await page.waitForURL(/\/v\/1$/, { timeout: 15_000 });
  await page.waitForSelector(".post-preview", { timeout: 20_000 });
  await app.settle();
  return { workPath, revisionPath: new URL(page.url()).pathname };
}

/** 制作者がリンクだけの第1版（Web のサイトの URL）を出す。終わると制作者のまま、第1版を開いている */
export async function submitWebLink(app: App, url = "https://example.invalid/") {
  const page = app.page;
  await app.signInAs("mock-nogiku-creator");
  const workPath = await app.openWork("公式サイト トップページ");
  await app.btn("最初の版を提出").click();
  await page.waitForSelector('m3e-dialog[open] input[placeholder="https://"]');
  await app.dialog().locator('input[placeholder="https://"]').fill(url);
  await app.tickSelfChecks();
  await app.dialog().locator("m3e-button", { hasText: "提出する" }).click();
  await page.waitForURL(/\/v\/1$/, { timeout: 20_000 });
  return { workPath, revisionPath: new URL(page.url()).pathname };
}
