import { formatName, type PublicQuestion } from "./model";

export function fmtQuestion(question: PublicQuestion) {
  return question.kind && Object.hasOwn(formatName, question.kind)
    ? formatName[question.kind] : formatName[question.options ? "multiple-choice" : "completion"];
}
