class OrgProfile {
  const OrgProfile({
    required this.login,
    required this.name,
    required this.avatarUrl,
    required this.htmlUrl,
    required this.publicRepos,
  });

  factory OrgProfile.fallback([String login = 'CodandoTV']) {
    return OrgProfile.fromJson(const {}, defaultLogin: login);
  }

  factory OrgProfile.fromJson(
    Map<String, dynamic> json, {
    String defaultLogin = 'CodandoTV',
  }) {
    final login = json['login'] as String? ?? defaultLogin;
    final rawName = json['name'] as String?;
    return OrgProfile(
      login: login,
      name: rawName != null && rawName.trim().isNotEmpty ? rawName : defaultLogin,
      avatarUrl:
          json['avatarUrl'] as String? ?? json['avatar_url'] as String? ?? 'https://github.com/$defaultLogin.png',
      htmlUrl: json['htmlUrl'] as String? ?? json['html_url'] as String? ?? 'https://github.com/$defaultLogin',
      publicRepos: json['publicRepos'] as int? ?? json['public_repos'] as int? ?? 0,
    );
  }

  final String login;
  final String name;
  final String avatarUrl;
  final String htmlUrl;
  final int publicRepos;

  Map<String, dynamic> toJson() => {
    'login': login,
    'name': name,
    'avatarUrl': avatarUrl,
    'htmlUrl': htmlUrl,
    'publicRepos': publicRepos,
  };
}
