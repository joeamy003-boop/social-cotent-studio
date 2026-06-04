// Lets us import the prompt-library markdown files as raw strings.
declare module "*.md" {
  const content: string;
  export default content;
}
