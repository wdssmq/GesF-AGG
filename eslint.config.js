import antfu from '@antfu/eslint-config'

export default antfu(
    {
        // 忽略抓取生成的数据
        ignores: ['data/**'],
        astro: true,
        stylistic: {
            // 缩进
            indent: 4,
            // 引号
            quotes: 'single',
            // 分号
            semi: false,
        },
    },
    {
        // 规则定义，按实际需要修改
        rules: {
            // 换行符
            'style/linebreak-style': ['error', 'unix'],
            // 单行注释的空格
            'style/spaced-comment': [
                'error',
                'always',
                {
                    line: {
                    // 继下述字符后再加空格
                        markers: ['!', '#', '/'],
                    },
                },
            ],

            /* ---------------- */

            // 对象或数组的拖尾逗号
            // always-multiline 表示只有在多行时才需要拖尾逗号
            'style/comma-dangle': ['warn', 'always-multiline'],
            // 箭头函数参数括号
            // as-needed 表示只有在需要时才添加括号
            'style/arrow-parens': [
                'warn',
                'as-needed',
                {
                // requireForBlockBody 表示在块体中需要括号
                    requireForBlockBody: true,
                },
            ],
            // 变量声明后未使用
            // args: "none" 表示不检查函数参数是否被使用
            'no-unused-vars': [
                'warn',
                {
                    args: 'none',
                },
            ],
            'unused-imports/no-unused-vars': [
                'warn',
                {
                    args: 'none',
                },
            ],
            // 函数圆括号之前的空格
            // 分别对匿名函数、异步箭头函数、命名函数设置
            'style/space-before-function-paren': [
                'warn',
                {
                    anonymous: 'never',
                    asyncArrow: 'always',
                    named: 'never',
                },
            ],
        },
    },
    {
        // astro 文件规则
        files: ['**/*.astro'],
        rules: {
            'style/indent': [
                'error',
                4,
                {
                    SwitchCase: 1,
                },
            ],
        },
    },
    {
        // JSON 文件规则
        files: ['**/*.json', '**/*.jsonc', '**/*.json5'],
        rules: {
            'jsonc/indent': 'off',
        },
    },
    {
        // YAML 文件规则：沿用 2 空格缩进，避免生成脚本被 stylistic.indent 改写
        files: ['**/*.yml', '**/*.yaml'],
        rules: {
            'yaml/indent': ['error', 2],
            'yaml/quotes': 'off',
            // 换行符由 Git core.autocrlf 管理，Windows 下不强制 LF
            'style/linebreak-style': 'off',
        },
    },
)
