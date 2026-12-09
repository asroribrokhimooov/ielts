export default function PromptContent({ text }: { text: string }) {
  return <div className="prompt-content" lang="en">{text.split("\n\n").map((block, id) => {
    const lines = block.split("\n");
    if (lines.length >= 2 && lines.every((line) => line.includes("|"))) {
      const [header, ...body] = lines.map((line) => line.split("|").map((cell) => cell.trim()));
      return <div className="prompt-table" key={id}><table><thead><tr>{header.map((cell, i) => <th key={i} scope="col">{cell}</th>)}</tr></thead>
        <tbody>{body.map((row, i) => <tr key={i}>{row.map((cell, j) => j ? <td key={j}>{cell}</td> : <th key={j} scope="row">{cell}</th>)}</tr>)}</tbody>
      </table></div>;
    }
    return <p key={id}>{block}</p>;
  })}</div>;
}
