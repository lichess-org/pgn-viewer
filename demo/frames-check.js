// Run the annotated-game layout checks by opening frames.html?check=1.
if (new URLSearchParams(location.search).has('check')) {
  window.addEventListener('load', () => {
    const results = Array.from(document.querySelectorAll('.frames iframe'), frame => {
      const doc = frame.contentDocument;
      const viewport = frame.contentWindow;
      const width = viewport.innerWidth;
      const height = viewport.innerHeight;
      const viewer = doc.querySelector('.lpv');
      const board = doc.querySelector('.lpv__board');
      const side = doc.querySelector('.lpv__side');
      const moves = doc.querySelector('.lpv__moves');
      const failures = [];

      if (!viewer || !board || !side || !moves) {
        return { width, height, failures: ['viewer missing'] };
      }

      const boardRect = board.getBoundingClientRect();
      const sideRect = side.getBoundingClientRect();
      if (boardRect.width < 1 || Math.abs(boardRect.width - boardRect.height) > 1)
        failures.push('board hidden or not square');
      if (moves.clientHeight < 1) failures.push('movelist hidden');
      const initialMoveScroll = moves.scrollTop;
      moves.scrollTop = moves.scrollHeight;
      if (!moves.scrollTop) failures.push('annotated movelist not scrollable');
      moves.scrollTop = initialMoveScroll;

      if (width <= 450) {
        if (Math.abs(sideRect.width - viewer.clientWidth) > 1) failures.push('side not full width');
        if (height >= 400) {
          if (doc.scrollingElement.scrollHeight > height + 1) failures.push('viewer exceeds viewport');
          if (sideRect.bottom < height - 1 || sideRect.bottom > height + 1)
            failures.push('side does not fill viewport');
        } else {
          // Once a 200px board, players, controls and a nonempty movelist no longer fit,
          // preserve the board size and allow the iframe itself to scroll to the list.
          const initialPageScroll = doc.scrollingElement.scrollTop;
          doc.scrollingElement.scrollTop = doc.scrollingElement.scrollHeight;
          if (side.getBoundingClientRect().bottom > height + 1) failures.push('side unreachable');
          doc.scrollingElement.scrollTop = initialPageScroll;
        }
      }

      return { width, height, board: boardRect.width, moves: moves.clientHeight, failures };
    });

    window.lpvFrameResults = results;
    document.documentElement.dataset.layoutCheck = results.every(result => result.failures.length === 0)
      ? 'passed'
      : 'failed';
    console.table(results);
  });
}
