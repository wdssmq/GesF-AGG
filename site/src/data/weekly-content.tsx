/** @jsx h */
/** @jsxFrag Fragment */
import type { WeeklyDigest } from '@fetcher/src/types.ts'

/** 声明自定义 JSX 工厂的类型，供 tsc 校验内建标签 */
declare global {
    namespace JSX {
        type Element = string
        interface IntrinsicElements {
            [elem: string]: Props
        }
    }
}

/** 转义 XML 文本与属性内容，避免汇总 HTML 破坏 feed 结构 */
export function escapeXml(value: string): string {
    return value.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&apos;')
}

/** 保留摘要中的 HTML 标签，仅转义可能破坏 XML 的裸 & */
function safeHtml(value: string): string {
    return value.replace(/&(?!(?:amp|lt|gt|quot|apos|#\d+|#x[\da-f]+);)/gi, '&amp;')
}

type Child = string | Child[]
const text = (child: Child): string => Array.isArray(child) ? child.map(text).join('') : String(child ?? '')

/** 极简 JSX 工厂：属性按 XML 转义，子节点原样拼接，动态文本由调用方转义 */
function h(tag: string | ((props: Props, ...children: Child[]) => string), props: Props | null, ...children: Child[]): string {
    if (typeof tag === 'function') return tag(props ?? {}, ...children)
    const attrs = props ? Object.entries(props).map(([key, value]) => ` ${key}="${escapeXml(String(value))}"`).join('') : ''
    return `<${tag}${attrs}>${children.map(text).join('')}</${tag}>`
}

/** 片段工厂：仅拼接子节点 */
function Fragment(_props: Props, ...children: Child[]): string {
    return children.map(text).join('')
}

type Props = Record<string, string | number>

/** 按来源分组渲染正文：组标题为纯文本，分页链接置于标题后的「查看更多」 */
export function renderWeeklyContent(digest: WeeklyDigest): string {
    return (
        <Fragment>
            {/* <h1>{escapeXml(digest.title)}</h1> */}
            {digest.groups.map(group => (
                <Fragment>
                    <h2>{escapeXml(group.title)} 丨 <a href={`/source/${group.sourceId}/`}>[查看更多]</a></h2>
                    {group.entries.map(entry => (
                        <Fragment>
                            <p><a href={entry.link}>{escapeXml(entry.title)}</a></p>
                            <div>{safeHtml(entry.summary)}</div>
                            {/* <small>{escapeXml(entry.published)}</small> */}
                        </Fragment>
                    ))}
                </Fragment>
            ))}
        </Fragment>
    )
}
