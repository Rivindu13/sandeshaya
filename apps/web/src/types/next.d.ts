import "next";

declare module "next" {
  interface PageProps<
    TParams = Record<string, string>,
    TSearchParams = Record<string, string | string[] | undefined>,
  > {
    params: Promise<TParams>;
    searchParams: Promise<TSearchParams>;
  }

  interface LayoutProps<TParams = Record<string, string>> {
    children: React.ReactNode;
    params: Promise<TParams>;
  }
}
