declare module "virtual:kotoba-catalog" {
  export const courseIndex: {
    id: string;
    file: string;
    title: { ja: string; zh: string };
  }[];
}
