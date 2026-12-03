import { MJMLConverter } from '../src/core/MJMLConverter';
import { defaultDesignSystem } from '../src/core/types';
import {
  getSocialIconImage,
  getSocialLinks,
  SOCIAL_ICON_BASE_URL,
} from '../src/core/utils/socialIcons';
import { generateBasicHTML } from '../src/react/modals/ExportModal';
import { componentTemplates } from '../src/react/constants/componentTemplates';

const social = (props: Record<string, unknown>) => ({ id: 's1', type: 'social' as const, props });

describe('getSocialLinks', () => {
  it('reads the canonical icons shape', () => {
    expect(getSocialLinks({ icons: [{ platform: 'facebook', url: 'https://fb.com/x' }] })).toEqual([
      { platform: 'facebook', url: 'https://fb.com/x' },
    ]);
  });

  it('reads legacy links and lowercases names', () => {
    expect(getSocialLinks({ links: [{ name: 'Facebook', href: 'https://fb.com/x' }] })).toEqual([
      { platform: 'facebook', url: 'https://fb.com/x' },
    ]);
  });

  it('prefers icons, even when empty, over legacy links', () => {
    expect(getSocialLinks({ icons: [], links: [{ name: 'Facebook', href: '#' }] })).toEqual([]);
  });

  it('tolerates missing or malformed data', () => {
    expect(getSocialLinks({})).toEqual([]);
    expect(getSocialLinks({ icons: [null, { platform: 'x' }] })).toEqual([{ platform: 'x', url: '#' }]);
  });
});

describe('getSocialIconImage', () => {
  it('uses MJML default icons', () => {
    expect(getSocialIconImage('linkedin')).toEqual({
      src: `${SOCIAL_ICON_BASE_URL}linkedin.png`,
      backgroundColor: '#0077b5',
    });
  });

  it('falls back to the web icon for platforms MJML lacks', () => {
    expect(getSocialIconImage('tiktok').src).toBe(`${SOCIAL_ICON_BASE_URL}web.png`);
  });
});

describe('social export', () => {
  const converter = new MJMLConverter();
  const toMjml = (props: Record<string, unknown>) =>
    converter.templateToMJML({ name: 't', components: [social(props) as any] });

  it('MJML: canonical icons become named social elements', () => {
    const mjml = toMjml({ icons: [{ platform: 'facebook', url: 'https://fb.com/x' }] });
    expect(mjml).toContain('<mj-social-element name="facebook" href="https://fb.com/x" />');
    expect(mjml).not.toContain('undefined');
  });

  it('MJML: legacy links still export, with lowercase names', () => {
    const mjml = toMjml({ links: [{ name: 'Facebook', href: 'https://fb.com/x' }] });
    expect(mjml).toContain('name="facebook"');
  });

  it('MJML: unknown platforms get the web icon via src', () => {
    const mjml = toMjml({ icons: [{ platform: 'tiktok', url: 'https://tiktok.com/@x' }] });
    expect(mjml).toContain(`src="${SOCIAL_ICON_BASE_URL}web.png"`);
    expect(mjml).toContain('alt="tiktok"');
  });

  it('escapes quotes in URLs', () => {
    const mjml = toMjml({ icons: [{ platform: 'facebook', url: 'https://x.com/"onmouseover="alert(1)' }] });
    expect(mjml).toContain('href="https://x.com/&quot;onmouseover=&quot;alert(1)"');
  });

  it('HTML fallback uses MJML icons, not Icons8', () => {
    const html = generateBasicHTML([social({ icons: [{ platform: 'instagram', url: 'https://ig.com/x' }] }) as any], defaultDesignSystem);
    expect(html).toContain(`${SOCIAL_ICON_BASE_URL}instagram.png`);
    expect(html).toContain('href="https://ig.com/x"');
    expect(html).not.toContain('icons8');
  });

  it('the default Social template uses the canonical icons shape', () => {
    const props = componentTemplates.social.props!;
    expect(props.icons).toHaveLength(3);
    expect(props.links).toBeUndefined();
    expect(toMjml(props)).toContain('name="facebook"');
  });
});
