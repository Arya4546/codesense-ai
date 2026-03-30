# 1. Install the packaging tool (one-time)
npm install -g @vscode/vsce

# 2. Create a Personal Access Token (PAT):
#    - Go to https://dev.azure.com
#    - Create an organization (if you don't have one)
#    - Click your profile icon → Personal Access Tokens → New Token
#    - Set scope to "Marketplace > Manage"
#    - Copy the token

# 3. Create a publisher (one-time):
vsce create-publisher your-publisher-name

# 4. Login with your PAT:
vsce login your-publisher-name

# 5. Update "publisher" in vscode-extension/package.json to match your publisher name

# 6. Package and publish:
cd vscode-extension 
vsce package        # Creates a .vsix file (you can test this locally)
vsce publish        # Publishes to the VS Code Marketplace
