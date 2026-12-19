class IssueLabel {
  const IssueLabel({required this.name, required this.color});

  factory IssueLabel.fromJson(Map<String, dynamic> json) {
    return IssueLabel(
      name: json['name'] as String? ?? '',
      color: json['color'] as String? ?? '6cc79a',
    );
  }

  final String name;
  final String color;

  Map<String, dynamic> toJson() => {'name': name, 'color': color};
}
