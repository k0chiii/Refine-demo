import { M3eDialog as RawDialog } from "@m3e/react/dialog";
import { useState, type ComponentProps } from "react";

type Props = ComponentProps<typeof RawDialog>;

/** ダイアログ自身の開閉だけを通す */
const own = (handler: (e: Event) => void) => (e: Event) => {
  if (e.target === e.currentTarget) handler(e);
};

/**
 * M3E のダイアログを、初めて開くまで描かない（性能。利用者指示 2026-10-15「操作の軽さはめちゃ大事」）。
 * 画面には閉じたダイアログがいくつも置かれていて（情報タブだけで 6 つ。制作物の編集は日付・ユーザー選択を含む）、
 * 閉じていても中身を全部描いていたため、タブを開くだけで 1 秒近く止まっていた（4 倍遅い CPU で 1,040ms）。
 * 一度開いたら描いたままにする（閉じるアニメーションと、2 回目以降をすぐ開くため）。
 *
 * 開閉のイベントはダイアログ自身のものだけを渡す。中の m3e-expansion-panel は opening〜closed を bubbles: true で
 * 出し直すので、そのまま受けると詳細を畳んだだけでダイアログの onClosed が呼ばれて閉じてしまっていた
 */
export function M3eDialog({ onOpening, onOpened, onClosing, onClosed, ...props }: Props) {
  const [mounted, setMounted] = useState(Boolean(props.open));
  if (props.open && !mounted) setMounted(true);
  return mounted ? (
    <RawDialog
      {...props}
      {...(onOpening ? { onOpening: own(onOpening) } : {})}
      {...(onOpened ? { onOpened: own(onOpened) } : {})}
      {...(onClosing ? { onClosing: own(onClosing) } : {})}
      {...(onClosed ? { onClosed: own(onClosed) } : {})}
    />
  ) : null;
}
