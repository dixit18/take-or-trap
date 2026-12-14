import json, chess
from pathlib import Path
seen=set()
for name in ('puzzles','extra','pack'):
 rows=json.loads(Path('docs',name+'.js').read_text(encoding='utf-8').split('=',1)[1].strip().rstrip(';'))
 for fen,line,san,take,description in rows:
  board=chess.Board(fen)
  assert board.is_valid() and board.board_fen() not in seen
  seen.add(board.board_fen())
  assert board.is_capture(chess.Move.from_uci(line[0]))
  for uci,notation in zip(line,san.split(),strict=True):
   m=chess.Move.from_uci(uci)
   assert m in board.legal_moves and board.san(m)==notation,(name,fen,uci,notation,board.san(m))
   assert not (m.promotion or board.is_castling(m) or board.is_en_passant(m))
   board.push(m)
print(len(seen),'unique verified positions')

