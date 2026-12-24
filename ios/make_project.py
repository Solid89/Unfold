"""Writes Unfold.xcodeproj. Only needed when a target or a build setting changes: Xcode 16 finds the files in App, Widget and Tests by itself."""
import hashlib, os
H = os.path.dirname(os.path.abspath(__file__)); I = lambda n: hashlib.sha256(n.encode()).hexdigest()[:24].upper()
q = lambda v: '"' + str(v).replace('\\', '\\\\').replace('"', '\\"').replace('\n', '\\n') + '"'
def fmt(v):
    if isinstance(v, dict): return '{ ' + ' '.join(f'{q(k)} = {fmt(x)};' for k, x in v.items()) + ' }'
    if isinstance(v, (list, tuple)): return '( ' + ' '.join(fmt(x) + ',' for x in v) + ' )'
    return q(v)
o = {}
def add(key, isa, /, **k): o[I(key)] = {'isa': isa, **k}; return I(key)
cfg = add('settings', 'PBXFileReference', lastKnownFileType='text.xcconfig', path='Config/Settings.xcconfig', sourceTree='<group>')
for f in ('App-Info.plist', 'Widget-Info.plist', 'App.entitlements', 'Widget.entitlements'): add(f, 'PBXFileReference', lastKnownFileType='text.plist.xml', path='Config/' + f, sourceTree='<group>')
SHARED = dict(SDKROOT='iphoneos', IPHONEOS_DEPLOYMENT_TARGET='17.0', TARGETED_DEVICE_FAMILY='1,2', SWIFT_VERSION='5.0', CODE_SIGN_STYLE='Automatic', GENERATE_INFOPLIST_FILE='NO', CLANG_ENABLE_MODULES='YES', ENABLE_USER_SCRIPT_SANDBOXING='NO', ALWAYS_SEARCH_USER_PATHS='NO', DEBUG_INFORMATION_FORMAT='dwarf-with-dsym', SUPPORTS_MACCATALYST='NO')
def configs(name, base=None, **s):
    ids = []
    for c in ('Debug', 'Release'):
        extra = dict(SWIFT_OPTIMIZATION_LEVEL='-Onone', SWIFT_ACTIVE_COMPILATION_CONDITIONS='DEBUG', ENABLE_TESTABILITY='YES', ONLY_ACTIVE_ARCH='YES') if c == 'Debug' and base else dict(SWIFT_COMPILATION_MODE='wholemodule', VALIDATE_PRODUCT='YES') if base else {}
        ids.append(add(name + c, 'XCBuildConfiguration', name=c, buildSettings={**s, **extra}, **({'baseConfigurationReference': base} if base else {})))
    return add(name + 'list', 'XCConfigurationList', buildConfigurations=ids, defaultConfigurationIsVisible=0, defaultConfigurationName='Release')
def target(name, folder, kind, ext, etype, phases=(), deps=(), **s):
    grp = add('folder' + folder, 'PBXFileSystemSynchronizedRootGroup', path=folder, sourceTree='<group>'); prod = add('product' + name, 'PBXFileReference', explicitFileType=etype, includeInIndex=0, path=f'{name}.{ext}', sourceTree='BUILT_PRODUCTS_DIR')
    base = [add(name + p, p, buildActionMask=2147483647, files=[], runOnlyForDeploymentPostprocessing=0) for p in ('PBXSourcesBuildPhase', 'PBXFrameworksBuildPhase', 'PBXResourcesBuildPhase')]
    return add('target' + name, 'PBXNativeTarget', name=name, productName=name, productReference=prod, productType='com.apple.product-type.' + kind, buildConfigurationList=configs(name, **s), buildPhases=base + list(phases), buildRules=[], dependencies=list(deps), fileSystemSynchronizedGroups=[grp])
def needs(who, name):
    p = add(who + name + 'proxy', 'PBXContainerItemProxy', containerPortal=I('project'), proxyType=1, remoteGlobalIDString=I('target' + name), remoteInfo=name); return add(who + name + 'dep', 'PBXTargetDependency', target=I('target' + name), targetProxy=p)
copy = add('copygame', 'PBXShellScriptBuildPhase', name='Pack the game', buildActionMask=2147483647, files=[], inputPaths=[], outputPaths=[], alwaysOutOfDate=1, runOnlyForDeploymentPostprocessing=0, shellPath='/bin/sh',
  shellScript='set -e\nrsync -a --delete --exclude tools --exclude README.md --exclude sw.js --exclude "*.ttf" --exclude ".*" "$SRCROOT/../game/" "$TARGET_BUILD_DIR/$UNLOCALIZED_RESOURCES_FOLDER_PATH/game/"\n')
wid = target('UnfoldWidget', 'Widget', 'app-extension', 'appex', 'wrapper.app-extension', PRODUCT_BUNDLE_IDENTIFIER='$(APP_ID).widget', PRODUCT_NAME='$(TARGET_NAME)', INFOPLIST_FILE='Config/Widget-Info.plist', CODE_SIGN_ENTITLEMENTS='Config/Widget.entitlements', SKIP_INSTALL='YES', APPLICATION_EXTENSION_API_ONLY='YES', LD_RUNPATH_SEARCH_PATHS='$(inherited) @executable_path/Frameworks @executable_path/../../Frameworks')
emb = add('embedfile', 'PBXBuildFile', fileRef=I('productUnfoldWidget'), settings={'ATTRIBUTES': ['RemoveHeadersOnCopy']})
embed = add('embed', 'PBXCopyFilesBuildPhase', name='Embed the widget', buildActionMask=2147483647, dstPath='', dstSubfolderSpec=13, files=[emb], runOnlyForDeploymentPostprocessing=0)
app = target('Unfold', 'App', 'application', 'app', 'wrapper.application', [copy, embed], [needs('app', 'UnfoldWidget')], PRODUCT_BUNDLE_IDENTIFIER='$(APP_ID)', PRODUCT_NAME='$(TARGET_NAME)', INFOPLIST_FILE='Config/App-Info.plist', CODE_SIGN_ENTITLEMENTS='Config/App.entitlements', ASSETCATALOG_COMPILER_APPICON_NAME='AppIcon', LD_RUNPATH_SEARCH_PATHS='$(inherited) @executable_path/Frameworks')
tst = target('UnfoldTests', 'Tests', 'bundle.unit-test', 'xctest', 'wrapper.cfbundle', (), [needs('tests', 'Unfold')], PRODUCT_BUNDLE_IDENTIFIER='$(APP_ID).tests', PRODUCT_NAME='$(TARGET_NAME)', GENERATE_INFOPLIST_FILE='YES', TEST_HOST='$(BUILT_PRODUCTS_DIR)/Unfold.app/Unfold', BUNDLE_LOADER='$(TEST_HOST)')
prods = add('products', 'PBXGroup', name='Products', children=[I('productUnfold'), I('productUnfoldWidget'), I('productUnfoldTests')], sourceTree='<group>')
main = add('main', 'PBXGroup', children=[cfg, I('folderApp'), I('folderWidget'), I('folderTests'), *[I(f) for f in ('App-Info.plist', 'Widget-Info.plist', 'App.entitlements', 'Widget.entitlements')], prods], sourceTree='<group>')
add('project', 'PBXProject', attributes={'BuildIndependentTargetsInParallel': 1, 'LastUpgradeCheck': 1600, 'TargetAttributes': {tst: {'TestTargetID': app}}}, buildConfigurationList=configs('project', cfg, **SHARED), compatibilityVersion='Xcode 16.0', developmentRegion='en', hasScannedForEncodings=0, knownRegions=['en', 'Base'], mainGroup=main, productRefGroup=prods, projectDirPath='', projectRoot='', targets=[app, wid, tst])
open(H + '/Unfold.xcodeproj/project.pbxproj', 'w').write('// !$*UTF8*$!\n{\n\tarchiveVersion = 1;\n\tclasses = { };\n\tobjectVersion = 77;\n\tobjects = {\n' + ''.join(f'\t\t{k} = {fmt(v)};\n' for k, v in o.items()) + f'\t}};\n\trootObject = {I("project")};\n}}\n')
ref = lambda n, e: f'<BuildableReference BuildableIdentifier="primary" BlueprintIdentifier="{I("target" + n)}" BuildableName="{n}.{e}" BlueprintName="{n}" ReferencedContainer="container:Unfold.xcodeproj"/>'
open(H + '/Unfold.xcodeproj/xcshareddata/xcschemes/Unfold.xcscheme', 'w').write(f'''<?xml version="1.0" encoding="UTF-8"?>
<Scheme LastUpgradeVersion="1600" version="1.7">
  <BuildAction parallelizeBuildables="YES" buildImplicitDependencies="YES"><BuildActionEntries><BuildActionEntry buildForTesting="YES" buildForRunning="YES" buildForProfiling="YES" buildForArchiving="YES" buildForAnalyzing="YES">{ref("Unfold", "app")}</BuildActionEntry></BuildActionEntries></BuildAction>
  <TestAction buildConfiguration="Debug" selectedDebuggerIdentifier="Xcode.DebuggerFoundation.Debugger.LLDB" selectedLauncherIdentifier="Xcode.DebuggerFoundation.Launcher.LLDB" shouldUseLaunchSchemeArgsEnv="NO"><MacroExpansion>{ref("Unfold", "app")}</MacroExpansion><Testables><TestableReference skipped="NO">{ref("UnfoldTests", "xctest")}</TestableReference></Testables></TestAction>
  <LaunchAction buildConfiguration="Debug" selectedDebuggerIdentifier="Xcode.DebuggerFoundation.Debugger.LLDB" selectedLauncherIdentifier="Xcode.DebuggerFoundation.Launcher.LLDB" launchStyle="0" useCustomWorkingDirectory="NO"><BuildableProductRunnable runnableDebuggingMode="0">{ref("Unfold", "app")}</BuildableProductRunnable></LaunchAction>
  <ProfileAction buildConfiguration="Release" shouldUseLaunchSchemeArgsEnv="YES"><BuildableProductRunnable runnableDebuggingMode="0">{ref("Unfold", "app")}</BuildableProductRunnable></ProfileAction>
  <AnalyzeAction buildConfiguration="Debug"/>
  <ArchiveAction buildConfiguration="Release" revealArchiveInOrganizer="YES"/>
</Scheme>
''')
