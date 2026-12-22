export interface PackageData {
  /** Package name as in npm, for example, `mantine-extension-template` */
  packageName: string;

  /** Description of the package, displayed below the title in documentation */
  packageDescription: string;

  /** Link to the documentation mdx file, used in "Edit this page button" */
  mdxFileUrl: string;

  /** Link to the repository on GitHub, used in header github icon and in "View source code button" */
  repositoryUrl: string;

  /** Link to the license file */
  licenseUrl?: string;

  /** Information about the author of the package */
  author: {
    /** Package author name, for example, `John Doe` */
    name: string;

    /** Author GitHub username, for example, `rtivital` */
    githubUsername: string;
  };
}

export const PACKAGE_DATA: PackageData = {
  packageName: '@gfazioli/mantine-cover-flow',
  packageDescription:
    'A shelf of covers in 3D to choose from by sight: drag it, flick it or use the arrow keys, and it slows down, snaps to a cover and mirrors them all on the floor.',
  mdxFileUrl: 'https://github.com/gfazioli/mantine-cover-flow/blob/master/docs/docs.mdx',
  repositoryUrl: 'https://github.com/gfazioli/mantine-cover-flow',
  licenseUrl: 'https://github.com/gfazioli/mantine-cover-flow/blob/master/LICENSE',
  author: {
    name: 'Giovambattista Fazioli',
    githubUsername: 'gfazioli',
  },
};
