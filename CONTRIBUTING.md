# Contributing to Mock Banking Server

Thank you for your interest in contributing! This document provides guidelines for contributing to the project.

## 🎯 Ways to Contribute

- 🐛 Report bugs
- 💡 Suggest new features
- 📝 Improve documentation
- 🔧 Submit bug fixes
- ✨ Add new bank configurations
- 🧪 Write tests

## 🚀 Getting Started

1. **Fork the repository**
   ```bash
   git clone https://github.com/yourusername/mock-banking-server.git
   cd mock-banking-server
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Create a branch**
   ```bash
   git checkout -b feature/your-feature-name
   ```

4. **Make your changes**
   - Follow the coding style
   - Add tests if applicable
   - Update documentation

5. **Test your changes**
   ```bash
   npm test
   npm run lint
   ```

6. **Commit your changes**
   ```bash
   git commit -m "feat: add amazing feature"
   ```

7. **Push and create PR**
   ```bash
   git push origin feature/your-feature-name
   ```

## 📝 Commit Message Guidelines

Follow [Conventional Commits](https://www.conventionalcommits.org/):

- `feat:` - New feature
- `fix:` - Bug fix
- `docs:` - Documentation changes
- `style:` - Code style changes (formatting, etc.)
- `refactor:` - Code refactoring
- `test:` - Adding or updating tests
- `chore:` - Maintenance tasks

Examples:
```
feat: add support for GraphQL endpoints
fix: resolve rate limiting issue
docs: update configuration examples
```

## 🏗️ Project Structure

```
mock-banking-server/
├── src/
│   ├── core/           # Core server logic
│   ├── middleware/     # Express middleware
│   ├── types/          # TypeScript types
│   └── utils/          # Utility functions
├── configs/
│   └── banks/          # Bank configurations
├── tests/              # Test files
└── docs/               # Documentation
```

## 🧪 Testing

- Write tests for new features
- Ensure all tests pass before submitting PR
- Aim for good test coverage

```bash
npm test
npm run test:coverage
```

## 📋 Adding a New Bank Configuration

1. Create a YAML file in `configs/banks/`
2. Follow the schema in existing configs
3. Test the configuration
4. Add documentation

Example:
```yaml
bank:
  name: "Example Bank"
  code: "EXAMPLE"
  version: "v1"
  baseUrl: "/api/example/v1"

# ... rest of configuration
```

## 🎨 Code Style

- Use TypeScript
- Follow ESLint rules
- Use Prettier for formatting
- Write clear, self-documenting code
- Add comments for complex logic

```bash
npm run lint
npm run format
```

## 📖 Documentation

- Update README.md for user-facing changes
- Add JSDoc comments for functions
- Include examples for new features
- Update CHANGELOG.md

## 🔍 Code Review Process

1. All PRs require review before merging
2. Address review comments promptly
3. Keep PRs focused and manageable
4. Rebase on main if needed

## ⚠️ Issue Guidelines

When reporting bugs, include:
- Clear description
- Steps to reproduce
- Expected vs actual behavior
- Environment details
- Relevant logs/screenshots

When suggesting features:
- Clear use case
- Proposed solution
- Alternative approaches considered

## 🤔 Questions?

- Open a discussion on GitHub
- Check existing issues
- Review documentation

## 📜 Code of Conduct

- Be respectful and inclusive
- Welcome newcomers
- Provide constructive feedback
- Focus on what's best for the project

## 🎉 Recognition

Contributors will be:
- Listed in README.md
- Mentioned in release notes
- Appreciated in the community

Thank you for contributing! 🙌
