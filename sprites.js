// Each row describes a line of pixels in the project demo.
const designs = [
  [
    "..pp....pp..",
    ".poppppppop.",
    ".pppppppppp.",
    "pppppppppppp",
    "pp.k.pp.k.pp",
    "pp.k.pp.k.pp",
    ".pppwwwwppp.",
    "..pwwkkwwp..",
    "...wwwwww...",
  ],
  [
    ".....mm.....",
    "....mmmm....",
    ".....mm.....",
    ".....pp.....",
    "..pppppppp..",
    "..p......p..",
    ".mmm....mmm.",
    "mmmmm..mmmmm",
    ".mmm....mmm.",
  ],
  [
    ".pppppppppp.",
    "pppppppppppp",
    "pppppppppppp",
    "ppwwpwwpwwpp",
    "ppwwpwwpwwpp",
    "pppppppppppp",
    ".pppppppppp.",
    "..ppp.......",
    "..pp........",
  ],
  [
    "....oooo....",
    "...o....o...",
    ".pppppppppp.",
    "pppppppppppp",
    "pppppooppppp",
    "kkkkkookkkkk",
    "pppppppppppp",
    "pppppppppppp",
    ".pppppppppp.",
  ],
  [
    "..k......k..",
    ".opoooooopo.",
    "oooooooooooo",
    "wwwwwwwwwwww",
    "wwwwwwwwkkww",
    "wwwwwwwkkwww",
    "wwkkwwkkwwww",
    "wwwkkkkwwwww",
    ".wwwkkwwwww.",
  ],
];
export function sprite(i) {
  let res = "";
  const colors = {
    p: "#c1a4ff",
    o: "#ffb678",
    m: "#78eab1",
    w: "#fbedd8",
    k: "#322443",
  };
  designs[i].forEach((row, y) =>
    [...row].forEach((v, x) => {
      if (colors[v])
        res +=
          '<rect x="' +
          x +
          '" y="' +
          y +
          '" width="1" height="1" fill="' +
          colors[v] +
          '"/>';
    }),
  );
  return (
    '<svg class="sprite" aria-hidden="true" viewBox="0 0 12 9" shape-rendering="crispEdges">' +
    res +
    "</svg>"
  );
}
